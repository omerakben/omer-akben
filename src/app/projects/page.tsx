"use client";

import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { projects } from "@/data/projects";
import { useRef, useState } from "react";

const roles = ["All", "Full-Stack", "AI", "QA", "QA/AI"] as const;
type Role = (typeof roles)[number];
const allTechnologies = Array.from(new Set(projects.flatMap((p) => p.technologies))).sort();
const ordered = [...projects].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
const grid = "grid gap-5 @3xl/shell:grid-cols-2 @5xl/shell:grid-cols-3";

export default function ProjectsPage() {
  const [role, setRole] = useState<Role>("All");
  const [tech, setTech] = useState<string[]>([]);
  const allRoleButton = useRef<HTMLButtonElement>(null);
  const filtered = role !== "All" || tech.length > 0;
  const visible = ordered.filter((project) =>
    (role === "All" || project.role === role) &&
    (tech.length === 0 || tech.some((item) => project.technologies.includes(item)))
  );
  const featured = visible.filter((project) => project.featured);
  const more = visible.filter((project) => !project.featured);

  return (
    <div className="bg-surf-0 px-4 py-6 @min-[40rem]/shell:px-6 @min-[40rem]/shell:py-16 @5xl/shell:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4 max-w-3xl @min-[40rem]/shell:mb-8">
          <p className="mb-1.5 font-mono text-xs @min-[40rem]/shell:mb-3 @min-[40rem]/shell:text-sm font-semibold text-text-2">Omer Akben / Portfolio</p>
          <h1 className="text-balance text-[clamp(2rem,1.2rem+4cqi,4.5rem)] font-black leading-[1.04] tracking-tight text-text-1">Projects</h1>
          <p className="mt-2 max-w-[52ch] text-base @min-[40rem]/shell:mt-4 @min-[40rem]/shell:text-lg text-text-2">
            AI products, automation, and open-source tools. Open a project to see what I built and how it works.
          </p>
        </header>

        <div className="mb-4 border-y border-border-line py-2 @min-[40rem]/shell:mb-7 @min-[40rem]/shell:py-3">
          <div className="flex flex-wrap items-center gap-1 @min-[40rem]/shell:gap-2" role="group" aria-label="Filter by role">
            {roles.map((value) =>
              <Button key={value} ref={value === "All" ? allRoleButton : undefined} variant={role === value ? "default" : "outline"} className="min-h-11 min-w-11 rounded-none px-2 @min-[40rem]/shell:px-4" aria-pressed={role === value} onClick={() => setRole(value)}>
                {value}
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-start gap-x-3">
            <details className="min-w-0 flex-1 basis-40">
              <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold text-text-2">
                Filter by technology{tech.length > 0 ? ` (${tech.length} selected)` : ""}
              </summary>
              <div className="flex flex-wrap gap-2 pb-2" role="group" aria-label="Technology options">
                {allTechnologies.map((value) =>
                  <Button key={value} variant={tech.includes(value) ? "default" : "outline"} className="min-h-11 rounded-none" aria-pressed={tech.includes(value)} onClick={() => setTech((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value])}>
                    {value}
                  </Button>
                )}
              </div>
            </details>
            <p className="flex min-h-11 items-center whitespace-nowrap text-sm text-text-2" role="status">{visible.length} {visible.length === 1 ? "project" : "projects"}</p>
            {filtered && <Button variant="ghost" className="min-h-11 underline underline-offset-4" onClick={() => { setRole("All"); setTech([]); allRoleButton.current?.focus(); }}>
              Reset filters
            </Button>}
          </div>
        </div>

        {!filtered && featured.length > 0 && <section aria-labelledby="featured-projects" className="mb-12">
          <h2 id="featured-projects" className="mb-2 text-xl @min-[40rem]/shell:mb-4 @min-[40rem]/shell:text-2xl font-bold tracking-tight text-text-1">Featured projects</h2>
          <div className={grid}>{featured.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>}
        {!filtered && more.length > 0 && <section aria-labelledby="more-projects">
          <h2 id="more-projects" className="mb-2 text-xl @min-[40rem]/shell:mb-4 @min-[40rem]/shell:text-2xl font-bold tracking-tight text-text-1">More projects</h2>
          <div className={grid}>{more.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>}
        {filtered && visible.length > 0 && <section aria-labelledby="matching-projects">
          <h2 id="matching-projects" className="mb-2 text-xl font-bold tracking-tight text-text-1 @min-[40rem]/shell:mb-4 @min-[40rem]/shell:text-2xl">Matching projects</h2>
          <div className={grid}>{visible.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>}
        {visible.length === 0 && <p className="py-10 text-text-2">No projects match these filters. Reset filters to see all projects.</p>}
      </div>
    </div>
  );
}
