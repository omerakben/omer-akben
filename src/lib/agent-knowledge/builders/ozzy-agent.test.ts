import { describe, expect, it } from "vitest";
import { facts } from "@/data/facts";
import { buildOzzyKnowledge } from "@/lib/agent-knowledge/builders/ozzy-agent";
import { RESUME } from "@/lib/constants";
import { elonAcademicProof, formatElonAcademicProofLine } from "@/lib/proof";

describe("Ozzy's public facts", () => {
  const prompt = buildOzzyKnowledge();

  it("keeps the academic cohort and qualifier with the approved outcomes", () => {
    expect(prompt).toContain(elonAcademicProof.deploymentWindow);
    expect(prompt).toContain(formatElonAcademicProofLine());
    expect(prompt).toContain("Trusted Unified Education & Learning");
    expect(prompt).not.toContain("mention the other 4 related projects");
  });

  it("uses listed credentials, current work preferences and the public PDF", () => {
    for (const credential of facts.certifications) {
      expect(prompt).toContain(credential.name);
    }
    expect(prompt).toContain(facts.professional.workPreferences.location);
    expect(prompt).toContain(RESUME.path);
    expect(prompt).not.toMatch(
      /6\+\+|MediTracks|deadline-demo\.vercel\.app|tuel\.vercel\.app|AWS Cloud Practitioner,/,
    );
  });
});
