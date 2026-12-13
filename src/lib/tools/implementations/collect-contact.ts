import { tool } from "ai";

import {
  CollectContactInput,
  CollectContactResponse,
  createErrorResponse,
  createSuccessResponse,
  collectContactInputSchema,
  collectContactResponseSchema,
} from "@/lib/tools/zod-schemas";
import { validateContactEmail } from "@/lib/email/validation";
import { logError } from "@/lib/log";
import { checkContactRateLimit, reserveContactEmail } from "@/lib/rate-limit";
import { recipientKey } from "@/lib/request-quota";
import { saveContactToRedis } from "@/lib/redis/contact-storage";

// Dynamic import for email functionality (optional dependency)
const sendZoomLinkEmail = async (params: {
  to: string;
  name: string;
  company?: string;
  purpose: string;
  conversationNotes?: string;
}): Promise<{ success: boolean; messageId?: string } | undefined> => {
  try {
    const { sendZoomLinkEmail: emailFn } =
      await import("@/lib/email/send-zoom-link");
    return await emailFn(params);
  } catch (error) {
    // Email dependencies not installed - graceful degradation
    logError("tools.collect-contact.email-import", error);
    return undefined;
  }
};

export const CONTACT_LIMIT_MESSAGE =
  "Contact collection limit reached. Please try again tomorrow.";

export const collectContact = tool<
  CollectContactInput,
  CollectContactResponse,
  Record<string, unknown>
>({
  description:
    "Collect contact information and email Omer's Zoom link only with explicit consent and a visitor-supplied address. Confirm sending only when data.emailSent is true.",
  inputSchema: collectContactInputSchema,
  outputSchema: collectContactResponseSchema,
  execute: async (input, { context }) => {
    const emailValidation = validateContactEmail(input.email);
    if (!emailValidation.valid) {
      return createErrorResponse(
        emailValidation.error ?? "Invalid email format"
      );
    }

    // Only the server supplies this key. Never accept it from tool arguments.
    const ipKey = context.contactIpKey;
    if (typeof ipKey !== "string" || !/^ip:[a-f0-9]{64}$/.test(ipKey)) {
      return createErrorResponse("Contact collection unavailable. Please use /contact.");
    }
    try {
      if (
        !(await checkContactRateLimit(ipKey)) ||
        !(await checkContactRateLimit(recipientKey(input.email))) ||
        !(await reserveContactEmail())
      ) {
        return createErrorResponse(CONTACT_LIMIT_MESSAGE);
      }
    } catch {
      return createErrorResponse("Contact collection unavailable. Please use /contact.");
    }

    let saved = false;
    try {
      await saveContactToRedis({
        name: input.name,
        email: input.email,
        company: input.company,
        purpose: input.purpose,
        notes: input.notes,
        preferredTime: input.preferredTime,
        collectedAt: new Date().toISOString(),
      });
      saved = true;
    } catch {
      console.error("[Contact] Could not save meeting request");
    }

    let emailResult: Awaited<ReturnType<typeof sendZoomLinkEmail>> | undefined;
    try {
      emailResult = await sendZoomLinkEmail({
        to: input.email,
        name: input.name,
        company: input.company,
        purpose: input.purpose,
        conversationNotes: input.notes,
      });
    } catch (error) {
      logError("tools.collect-contact.email", error);
    }

    const zoomLink = process.env.OMER_ZOOM_LINK;
    const emailSent = emailResult?.success ?? false;
    if (!saved && !emailSent) {
      return createErrorResponse(
        "I couldn’t save your request or send the link. Please use the contact page."
      );
    }
    const message = emailSent
      ? `Perfect! I've sent Omer's Zoom link to ${input.email}. Check your inbox!`
      : "Your contact details were saved, but I couldn’t send the email. Please use the contact page to reach Omer.";

    return createSuccessResponse({
      success: true,
      emailSent,
      zoomLink,
      message,
      messageId: emailResult?.messageId,
    });
  },
});
