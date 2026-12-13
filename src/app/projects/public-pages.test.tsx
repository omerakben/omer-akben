import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Privacy, { metadata as privacy } from "@/app/privacy/page";
import Deadline, { metadata as deadline } from "@/app/projects/capstone-deadline/page";
import TuelLibrary, { metadata as library } from "@/app/projects/tuel-animation-library/page";
import { metadata as status } from "@/app/status/layout";
import Terms, { metadata as terms } from "@/app/terms/page";
import { getProjectBySlug } from "@/data/projects";
import { projectsPortfolio } from "@/lib/agent-knowledge/domains/projects-portfolio";

describe("Public page navigation", () => {
  it.each([
    ["/privacy", privacy],
    ["/terms", terms],
    ["/status", status],
    ["/projects/capstone-deadline", deadline],
    ["/projects/tuel-animation-library", library],
  ] as const)("identifies %s in search results and shares", (path, metadata) => {
    const url = `https://omerakben.com${path}`;
    expect(metadata.alternates?.canonical).toBe(url);
    expect(metadata.openGraph?.url).toBe(url);
    expect(String(metadata.title).match(/Omer Akben/g)).toHaveLength(1);
  });

  for (const Page of [Privacy, Terms, Deadline, TuelLibrary]) {
    it(`${Page.name} keeps the shell’s main landmark unique`, () => {
      render(
        <main>
          <Page />
        </main>
      );
      expect(screen.getAllByRole("main")).toHaveLength(1);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    });
  }

  it("offers the source instead of retired demos in case studies and Ozzy", () => {
    const { container } = render(<><Deadline /><TuelLibrary /></>);
    for (const slug of ["capstone-deadline", "tuel-animation-library"]) {
      const project = getProjectBySlug(slug);
      expect(project?.githubUrl).toBeTruthy();
      expect(container.querySelector(`a[href="${project?.githubUrl}"]`)).toBeTruthy();
    }
    const retired = /deadline-demo\.vercel\.app|deadline-production\.up\.railway\.app|tuel(-lib)?\.vercel\.app/;
    expect(projectsPortfolio).not.toMatch(retired);
    for (const link of container.querySelectorAll("a")) {
      expect(link.href).not.toMatch(retired);
    }
  });
});
