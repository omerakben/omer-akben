"use client";

import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { projects } from "@/data/projects";
import { useState } from "react";

const roles = ["All", "Full-Stack", "AI", "QA", "QA/AI"] as const;
type Role = (typeof roles)[number];
const allTechnologies = Array.from(new Set(projects.flatMap((p) => p.technologies))).sort();
const ordered = [...projects].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
const grid = "grid gap-5 @3xl/shell:grid-cols-2 @5xl/shell:grid-cols-3";

export default function ProjectsPage() {
  const [role, setRole] = useState<Role>("All");
  const [tech, setTech] = useState<string[]>([]);
  const visible = ordered.filter((project) =>
    (role === "All" || project.role === role) &&
    (tech.length === 0 || tech.some((item) => project.technologies.includes(item)))
  );
  const featured = visible.filter((project) => project.featured);
  const more = visible.filter((project) => !project.featured);

  return (
    <div className="bg-surf-0 px-4 py-10 @min-[40rem]/shell:px-6 @min-[40rem]/shell:py-16 @5xl/shell:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 max-w-3xl">
          <p className="mb-3 font-mono text-sm font-semibold text-text-2">Omer Akben / Portfolio</p>
          <h1 className="text-balance text-[clamp(2.5rem,1.5rem+4cqi,4.5rem)] font-black leading-[1.04] tracking-tight text-text-1">Projects</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-text-2">
            AI products, automation, and open-source tools. Open a project to see what I built and how it works.
          </p>
        </header>

        <div className="mb-7 border-y border-border-line py-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by role">
            {roles.map((value) =>
              <Button key={value} variant={role === value ? "default" : "outline"} className="min-h-11 rounded-none" aria-pressed={role === value} onClick={() => setRole(value)}>
                {value}
              </Button>
            )}
            <Button variant="ghost" className="min-h-11 underline underline-offset-4" onClick={() => { setRole("All"); setTech([]); }}>
              Reset filters
            </Button>
          </div>
          <details className="mt-2">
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
          <p className="mt-1 text-sm text-text-2" role="status">{visible.length} {visible.length === 1 ? "project" : "projects"}</p>
        </div>

        {featured.length > 0 && <section aria-labelledby="featured-projects" className="mb-12">
          <h2 id="featured-projects" className="mb-4 text-2xl font-bold tracking-tight text-text-1">Featured projects</h2>
          <div className={grid}>{featured.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>}
        {more.length > 0 && <section aria-labelledby="more-projects">
          <h2 id="more-projects" className="mb-4 text-2xl font-bold tracking-tight text-text-1">More projects</h2>
          <div className={grid}>{more.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </section>}
        {visible.length === 0 && <p className="py-10 text-text-2">No projects match these filters. Reset filters to see all projects.</p>}
      </div>
    </div>
  );
}
