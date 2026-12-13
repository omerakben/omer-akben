import { requestIpKey } from "@/lib/request-quota";
import {
  collectContact,
  CONTACT_LIMIT_MESSAGE,
} from "@/lib/tools/implementations/collect-contact";
import { NextResponse } from "next/server";
import { collectContactInputSchema } from "@/lib/tools/zod-schemas";

/**
 * Collect Contact API Route
 *
 * Handles contact information collection for visitors interested in connecting with Omer.
 * Protected by feature flag: ENABLE_CONTACT_COLLECTION
 *
 * POST /api/tools/collect-contact
 * Body: { name, email, purpose, company?, notes?, preferredTime? }
 *
 * Features:
 * - Email validation (format + disposable domain detection)
 * - 5 per IP and recipient, 50 automated sends total in 24 hours
 * - Redis persistence (7-day TTL with PII redaction)
 * - Zoom link email delivery via Resend
 */
export async function POST(req: Request) {
  // Feature flag check
  if (process.env.ENABLE_CONTACT_COLLECTION !== "true") {
    return NextResponse.json(
      {
        success: false,
        error: "Contact collection is currently disabled",
      },
      { status: 503 }
    );
  }

  try {
    const parsed = collectContactInputSchema.safeParse(
      await req.json().catch(() => null)
    );
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid contact details" },
        { status: 400 }
      );
    }

    const result = await collectContact.execute!(parsed.data, {
      messages: [],
      toolCallId: "contact-request",
      context: { contactIpKey: requestIpKey(req.headers) },
    });

    // Check if result has success property and handle accordingly
    if (typeof result === "object" && result !== null && "success" in result) {
      const response = result as { success: boolean; error?: string };
      if (!response.success) {
        const status = response.error === CONTACT_LIMIT_MESSAGE ? 429 : 400;
        return NextResponse.json(result, { status });
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error(
      "[collect-contact] Request failed",
      error instanceof Error ? error.name : "Unknown"
    );
    return NextResponse.json(
      {
        success: false,
        error: "Contact collection failed",
      },
      { status: 500 }
    );
  }
}

// Support GET for health check
export async function GET() {
  if (process.env.ENABLE_CONTACT_COLLECTION !== "true") {
    return NextResponse.json({
      available: false,
      reason: "Feature disabled",
    });
  }

  return NextResponse.json({
    available: true,
    endpoint: "/api/tools/collect-contact",
    method: "POST",
    requiredFields: ["name", "email", "purpose"],
    optionalFields: ["company", "notes", "preferredTime"],
  });
}
