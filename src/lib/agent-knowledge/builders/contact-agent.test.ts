import { buildEnhancedSystemPrompt } from "@/lib/agent-knowledge-base";
import { buildContactKnowledge } from "@/lib/agent-knowledge/builders/contact-agent";
import { buildOzzyKnowledge } from "@/lib/agent-knowledge/builders/ozzy-agent";
import { buildSharedKnowledge } from "@/lib/agent-knowledge/shared";
import { describe, expect, it } from "vitest";

describe("email capability in portfolio prompts", () => {
  it("only describes the sending tool to a contact agent that has it", () => {
    for (const prompt of [
      buildSharedKnowledge(),
      buildEnhancedSystemPrompt(),
      buildOzzyKnowledge(),
      buildContactKnowledge(),
    ]) {
      expect(prompt).not.toMatch(/collect_contact|I can (also )?send you an email|sarah@techcore/i);
    }
    expect(buildOzzyKnowledge()).not.toContain("download_certificate");
    const enabled = buildContactKnowledge(undefined, true);
    expect(enabled).toContain("collect_contact only after explicit consent");
    expect(enabled).toContain("address the visitor supplied");
    expect(enabled).toContain("data.emailSent is true");
    expect(enabled).toContain("emailSent is false");
  });
});
