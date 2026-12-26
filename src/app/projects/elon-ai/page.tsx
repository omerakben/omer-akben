import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getProjectBySlug } from "@/data/projects";
import { createMetadata } from "@/lib/metadata";
import { ArrowLeft, Download, ExternalLink, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = createMetadata({
  title: "Elon AI — TUEL AI Platform",
  description:
    "See how Elon University's course tutor cites lecture material, explore the tradeoff in hybrid search and run a synthetic citation check.",
  path: "/projects/elon-ai",
});

const evalFile = "elon-citations.mjs";

export default function ElonAiProjectPage() {
  const project = getProjectBySlug("elon-ai");

  if (!project) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-6xl bg-surf-0 px-4 pt-2 pb-16 text-text-1 @min-[40rem]/shell:px-8 @min-[40rem]/shell:pt-5">
      <Link
        href="/projects"
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-text-2 hover:text-text-1"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to Projects
      </Link>

      <div className="grid gap-4 @min-[52rem]/shell:grid-cols-[2fr_3fr] @min-[52rem]/shell:gap-x-8">
        <header>
          <h1 className="text-4xl font-bold tracking-tight @min-[40rem]/shell:text-5xl">
            {project.shortTitle ?? project.title}
          </h1>
          <p className="mt-2 max-w-prose text-text-2 @min-[40rem]/shell:text-lg">
            At Elon University, students can trace the TUEL AI tutor’s
            answers back to their lecture slides.
          </p>
        </header>

        {project.image && (
          <figure className="min-w-0 @min-[52rem]/shell:col-start-2 @min-[52rem]/shell:row-span-3 @min-[52rem]/shell:row-start-1">
            <a href={project.image} className="block">
              <Image
                src={project.image}
                alt="Open the full-size Elon AI preview showing the ECON 201 tutor explaining supply curves"
                width={1968}
                height={1081}
                sizes="(min-width: 1152px) 634px, (min-width: 832px) 60vw, 96vw"
                preload
                className="block h-auto w-full rounded-xl border border-border-line"
              />
            </a>
            <figcaption className="mt-2 text-sm text-text-2">
              The public preview shows the source below the answer on supply
              curves. It cites the Week 3 lecture slides, page 12.
            </figcaption>
          </figure>
        )}

        <Card className="@min-[52rem]/shell:col-start-1">
          <CardContent className="flex items-start gap-3 p-4">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 h-6 w-6 shrink-0 text-brand-primary"
            />
            <div>
              <h2 className="font-semibold">
                Elon University Intellectual Property
              </h2>
              <p className="mt-1 text-sm text-text-2">
                This flagship deployment is delivered for Elon University and
                remains institutional/client IP. Source code is maintained in
                private repositories for authorized partners only.
              </p>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-start gap-3">
          <Button asChild className="min-h-11">
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              Visit Elon AI <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <a
              href="https://tuel.ai/#demo"
              target="_blank"
              rel="noopener noreferrer"
            >
              TUEL AI demo <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <Button asChild variant="ghost" className="min-h-11 underline">
            <a href="#synthetic-citation-check">Try the synthetic citation check</a>
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-3xl space-y-8 border-t border-border-line pt-8">
        <section className="space-y-3 leading-relaxed text-text-2">
          <h2 className="text-2xl font-bold tracking-tight text-text-1">
            Why combine vector and keyword search?
          </h2>
          <p>
            “Why do sellers offer more when the price goes up?” A student can
            ask that question without knowing the term “supply curve.” Vector
            search can still find the relevant slide. For an exact label like
            “Lab 2,” keyword search has an advantage.
          </p>
          <p>
            I implemented hybrid search for TUEL AI with pgvector and keyword
            search. The tradeoff is that the system has to merge and rank two
            sets of results. A syllabus from a different section can match
            “Lab 2” word for word. Even if the deadline happens to agree, that
            syllabus can’t establish when this student’s work is due.
          </p>
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold text-text-1">
              Project timeline and related work
            </summary>
            <p>
              {project.startDate} – {project.endDate} ·{" "}
              <a className="underline" href="https://elon-ai.app/features-matrix">
                Elon AI feature matrix
              </a>
            </p>
            <div className="flex flex-wrap gap-x-4">
              {["elon-ai-agent", "elon-ai-toolbox", "elongpt", "lsb-ai-studio"].map(
                (slug) => {
                  const related = getProjectBySlug(slug);
                  return related && (
                    <Link
                      key={slug}
                      className="inline-flex min-h-11 items-center underline"
                      href={`/projects/${slug}`}
                    >
                      {related.shortTitle ?? related.title}
                    </Link>
                  );
                }
              )}
            </div>
          </details>
        </section>

        <Card>
          <CardContent className="space-y-4 p-4 text-text-2 @min-[40rem]/shell:p-6">
            <h2
              id="synthetic-citation-check"
              tabIndex={-1}
              className="scroll-mt-28 text-2xl font-bold tracking-tight text-text-1"
            >
              Run the synthetic citation check
            </h2>
            <p>
              The answer stays the same across all 14 cases. Only the citations
              change.
            </p>
            <blockquote className="border-l-4 border-brand-primary pl-4 text-lg font-semibold text-text-1">
              “Lab 2 is due Friday at 5 pm.”
            </blockquote>
            <p>
              For DEMO 101, section A, edition 2, either the syllabus or the
              calendar supports the answer. Two sources can also work together
              if one gives the day and the other gives the time.
            </p>
            <p>
              Section B’s syllabus and an older edition both give the same
              deadline. Neither is applicable. A citation that only gives the day
              is incomplete; a missing passage cannot be verified.
            </p>
            <p className="text-sm">
              This deterministic test compares hand-labeled fictional records.
              The rules are illustrative, not code from the deployed tutor.
              It runs offline without a model or university data and measures
              neither tutor accuracy nor student outcomes.
            </p>
            <Button asChild variant="outline" className="min-h-11 text-text-1">
              <a href={`/${evalFile}`} download={evalFile}>
                <Download aria-hidden="true" className="size-4" />
                Download citation test
              </a>
            </Button>
            <p>
              Run this in the download folder with Node.js. No packages are
              required.
            </p>
            <code className="block bg-surf-0 p-3 font-mono text-sm text-text-1 [overflow-wrap:anywhere]">
              node --test {evalFile}
            </code>
            <p className="text-sm">
              Expect 14 passing tests. A pass means the check returned the
              expected verdict, including when it rejected a citation.
            </p>
          </CardContent>
        </Card>
      </div>
    </article>
  );
}
