import type { Project } from "@/data/projects";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function ProjectCard({ project }: { project: Project }) {
  const title = project.shortTitle ?? project.title;
  const href = `/projects/${project.slug}`;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-line bg-surf-1">
      <div className="flex flex-1 flex-col p-3 @min-[40rem]/shell:p-5">
        <div className="mb-1 flex @min-[40rem]/shell:mb-3 flex-wrap items-center gap-2 text-xs font-medium text-text-2">
          <span>{project.role}</span>
          {project.status ? <span className="capitalize">· {project.status.replace("-", " ")}</span> : null}
        </div>
        <h3 className="text-xl font-bold tracking-tight text-text-1">
          <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline">
            {title}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
          </Link>
        </h3>
        <p className="mb-2 text-sm @min-[40rem]/shell:mb-5 leading-relaxed text-text-2">{project.description}</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-0 text-sm font-medium">
          {project.demoUrl ? <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={`View live demo: ${title}`}>Live demo</a> : null}
          {project.githubUrl ? <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`Source code for ${title}`}>Source code</a> : null}
        </div>
      </div>
      {project.image ? (
        <div className="relative aspect-video border-t border-border-line @min-[40rem]/shell:-order-1 @min-[40rem]/shell:border-t-0 @min-[40rem]/shell:border-b bg-surf-2">
          <Image
            src={project.image}
            alt={`${title} project preview`}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 48vw, 96vw"
            className="object-contain"
          />
        </div>
      ) : null}
    </article>
  );
}
