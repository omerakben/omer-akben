import { RESUME_DOWNLOAD } from "@/lib/constants";
import { facts } from "@/data/facts";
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
  description: `Provide Omer’s latest PDF resume, covering his AI engineering work and ${facts.professional.yearsOfExperience} years in SDET and QA automation.`,
  inputSchema: downloadResumeInputSchema,
  outputSchema: downloadResumeResponseSchema,
  execute: async (input) => {
    if (input.format !== "resume") {
      return createErrorResponse(`Invalid format: ${input.format}`);
    }

    return createSuccessResponse(RESUME_DOWNLOAD);
  },
});
