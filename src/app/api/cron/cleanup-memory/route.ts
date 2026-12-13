/**
 * Vercel Cron Job: Episodic Memory Cleanup
 *
 * Scheduled to run every Sunday at 3am UTC.
 * Deletes episodic memory vectors older than 90 days to prevent unbounded growth.
 *
 * Schedule: 0 3 * * 0 (Every Sunday at 3:00 AM UTC)
 *
 * Vercel Cron Documentation:
 * https://vercel.com/docs/cron-jobs
 */

import { RedisEpisodicMemory } from "@/lib/mastra/memory/episodic";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60; // 60 seconds timeout for cleanup operation

/**
 * GET /api/cron/cleanup-memory
 *
 * Triggered by Vercel Cron on schedule.
 * Performs cleanup of episodic memories older than 90 days.
 *
 * Returns:
 * - 200: Cleanup successful with deletion count
 * - 401: Missing or invalid authorization
 * - 503: Cleanup is not configured
 * - 500: Cleanup failed
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret?.trim()) {
    return NextResponse.json({ error: "Cleanup unavailable" }, { status: 503 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const memory = new RedisEpisodicMemory();
    const deletedCount = await memory.cleanup(90); // 90-day TTL

    return NextResponse.json({
      success: true,
      deletedCount,
      timestamp: new Date().toISOString(),
    });
  } catch {
    console.error("[Cron] Episodic memory cleanup failed");

    return NextResponse.json(
      {
        success: false,
        error: "Cleanup failed",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
