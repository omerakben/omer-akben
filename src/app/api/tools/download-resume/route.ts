import { RESUME_DOWNLOAD } from "@/lib/constants";
import { downloadResumeInputSchema } from "@/lib/tools/zod-schemas";
import { NextRequest, NextResponse } from "next/server";

function resumeResponse(body: unknown) {
  const parsed = downloadResumeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid résumé request" },
      { status: 400 }
    );
  }
  return NextResponse.json({
    success: true,
    data: {
      ...RESUME_DOWNLOAD,
      // Keep the legacy HTTP field for older clients. Ozzy gets only the PDF.
      googleDriveUrl:
        "https://drive.google.com/file/d/1_Q4LEz9emCn2FpR5Mbw9eSi62Rs1HOYw/view?usp=sharing",
    },
  });
}

export function GET(request: NextRequest) {
  return resumeResponse({
    format: request.nextUrl.searchParams.get("format") ?? undefined,
  });
}

export async function POST(request: NextRequest) {
  return resumeResponse(await request.json().catch(() => null));
}
