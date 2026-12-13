import { buildOzzyKnowledge } from "@/lib/agent-knowledge/builders/ozzy-agent";
import fs from "node:fs";
import path from "node:path";

function loadResumeContent(): string {
  try {
    const assetsPath = path.join(process.cwd(), "public", "assets");

    return fs.readFileSync(
      path.join(assetsPath, "Omer_Akben_Resume.md"),
      "utf-8"
    );
  } catch (error) {
    console.error("Failed to load resume markdown files:", error);
    return "";
  }
}

/**
 * @deprecated New callers should use buildOzzyKnowledge. This compatibility
 * entry point also embeds the original résumé Markdown for legacy consumers.
 */
export function buildEnhancedSystemPrompt(currentPath?: string): string {
  return `${buildOzzyKnowledge(currentPath)}

# COMPLETE RESUME - SOURCE OF TRUTH

${loadResumeContent()}`.trim();
}

export const enhancedSystemPrompt = buildEnhancedSystemPrompt();
