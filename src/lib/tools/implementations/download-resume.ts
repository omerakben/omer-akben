import { RESUME_DOWNLOAD } from "@/lib/constants";
import { tool } from "ai";

import {
  DownloadResumeInput,
  DownloadResumeResponse,
  createErrorResponse,
  createSuccessResponse,
  downloadResumeInputSchema,
  downloadResumeResponseSchema,
} from "@/lib/tools/zod-schemas";

export const downloadResume = tool<
  DownloadResumeInput,
  DownloadResumeResponse,
  Record<string, unknown>
>({
  description: "Provide a direct download of Omer’s current résumé in PDF format.",
  inputSchema: downloadResumeInputSchema,
  outputSchema: downloadResumeResponseSchema,
  execute: async (input) => {
    if (input.format !== "resume") {
      return createErrorResponse(`Invalid format: ${input.format}`);
    }

    return createSuccessResponse(RESUME_DOWNLOAD);
  },
});
