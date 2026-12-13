import { describe, expect, it } from "vitest";
import { facts } from "@/data/facts";
import { buildEnhancedSystemPrompt } from "@/lib/agent-knowledge-base";
import { buildContactKnowledge } from "@/lib/agent-knowledge/builders/contact-agent";
import { buildOzzyKnowledge } from "@/lib/agent-knowledge/builders/ozzy-agent";
import { RESUME } from "@/lib/constants";
import { elonAcademicProof, formatElonAcademicProofLine } from "@/lib/proof";

describe("Ozzy's public facts", () => {
  const prompt = buildOzzyKnowledge();

  it.each([
    ["portfolio", prompt],
    ["contact", buildContactKnowledge("/recruiter")],
    ["legacy", buildEnhancedSystemPrompt()],
  ])("keeps the %s assistant separate from Omer and links his PDF", (_, text) => {
    expect(text).toContain("I'm Ozzy, Omer Akben's AI portfolio assistant.");
    expect(text).toContain("Use first person only for your role as his assistant.");
    expect(text).toContain(
      `${facts.professional.yearsOfExperience} years of SDET and QA automation experience`,
    );
    expect(text).not.toContain("years spanning QA/SDET and product delivery");
    expect(text).not.toMatch(
      /\bI(?:['’]m| am) (?:a |an |authorized|working)|\bI (?:built|founded|served|design|specialize|have \d)|\bmy (?:capstone|stack|projects|SDET|career|official status)/i,
    );
    expect(text).toContain(`[Download Omer's résumé](${RESUME.path})`);
    expect(text).not.toMatch(/drive\.google\.com|126KB|Download Resume".*\/recruiter/i);
  });

  it("separates work before TUEL from the later overlapping Oteemo role", () => {
    expect(prompt).toMatch(
      /Before starting TUEL AI in January 2024,[^.!]+Fannie Mae[^.!]+Xsolis/,
    );
    expect(prompt).toContain("Engineering Consulting Services (ECS), ending in January 2024");
    expect(prompt).toContain("The 2025 role at Oteemo overlapped TUEL AI.");
    expect(prompt).toContain("Exclude Oteemo when answering questions about work before TUEL.");
    for (const role of facts.experience) {
      expect(prompt).toContain(`${role.title} — ${role.company}`);
      expect(prompt).toContain(role.period);
    }
  });

  it("keeps the academic cohort and qualifier with the approved outcomes", () => {
    expect(prompt).toContain(elonAcademicProof.deploymentWindow);
    expect(prompt).toContain(formatElonAcademicProofLine());
    expect(prompt).toContain("The weekly engagement qualifier applies only to the exam average.");
    expect(prompt).not.toMatch(/90%\+(?! exam average among engaged weekly users)/);
    expect(prompt).toContain("[Elon AI case study](/projects/elon-ai)");
    expect(prompt).toContain("Never invent source titles, page numbers, quotations, or citation UI details.");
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
