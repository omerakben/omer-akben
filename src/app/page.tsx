import { ExpandableQuote } from "@/components/expandable-quote";
import { HeroSectionStatic } from "@/components/hero-section-static";
import { ProjectCard } from "@/components/project-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getFeaturedProjects } from "@/data/projects";
import { testimonials } from "@/data/testimonials";
import { createMetadata } from "@/lib/metadata";
import { getPersonSchema, getWebSiteSchema } from "@/lib/structured-data";
import { ArrowRight, Mail, Quote, UserCheck } from "lucide-react";
import Link from "next/link";

export const metadata = createMetadata({});

const MAX_FEATURED_PROJECTS = 3;

export default async function HomePage() {
  const featuredProjects = getFeaturedProjects()
    .filter((project) => project.slug !== "elon-ai")
    .sort((a, b) => {
      if (a.displayOrder !== undefined && b.displayOrder === undefined)
        return -1;
      if (a.displayOrder === undefined && b.displayOrder !== undefined)
        return 1;
      if (a.displayOrder !== undefined && b.displayOrder !== undefined) {
        return a.displayOrder - b.displayOrder;
      }
      return 0;
    })
    .slice(0, MAX_FEATURED_PROJECTS);
  const leadershipTestimonials = testimonials.filter(
    (t) => t.type === "leadership"
  );
  const teamTestimonials = testimonials.filter((t) => t.type === "team");

  return (
    <>
      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPersonSchema()),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getWebSiteSchema()),
        }}
      />

      {/* Hero Bento Section */}
      <HeroSectionStatic />

      <section aria-labelledby="selected-work" className="border-t border-border-line bg-surf-0 px-4 py-12 @min-[40rem]/shell:px-6 @5xl/shell:px-8 @5xl/shell:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="selected-work" className="text-3xl font-black tracking-tight text-text-1 @3xl/shell:text-4xl">
                Selected work
              </h2>
              <p className="mt-2 text-base text-text-2">
                What I built, who it serves, and how it works.
              </p>
            </div>
            <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-1 underline underline-offset-4">
              All projects <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="grid gap-5 @3xl/shell:grid-cols-2 @5xl/shell:grid-cols-3">
            {featuredProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        </div>
      </section>

      <section aria-labelledby="portfolio-stack" className="border-t border-border-line bg-surf-0 px-4 py-8 @min-[40rem]/shell:px-6 @5xl/shell:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id="portfolio-stack" className="text-xl font-bold text-text-1">Technologies I work with</h2>
            <p className="mt-1 text-sm text-text-2">TypeScript, Python, React, and AI evaluation.</p>
          </div>
          <Link href="/skills" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-1 underline underline-offset-4">
            Explore my skills <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="border-y-2 border-border-line bg-surf-1 px-4 py-16 @min-[40rem]/shell:px-6 @5xl/shell:px-8 @5xl/shell:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <div className="mb-2 font-mono text-xs font-bold text-synth-emerald">
              {"// 02_PEER_VERIFICATION"}
            </div>
            <h2 className="mb-3 text-3xl font-black tracking-tight text-text-1 @3xl/shell:text-4xl">
              What People Say
            </h2>
            <p className="mx-auto max-w-2xl text-base text-text-2 @min-[40rem]/shell:text-lg">
              Testimonials from engineering leaders, clients, and collaborators.
            </p>
          </div>

          {/* Leadership Testimonials */}
          <div className="mb-12">
            <div className="mb-6 flex items-center gap-3">
              <div className="h-[2px] flex-1 bg-border-line" />
              <h3 className="px-3 font-mono text-xs font-bold uppercase tracking-wider text-text-2">
                Leadership &amp; Management
              </h3>
              <div className="h-[2px] flex-1 bg-border-line" />
            </div>
            <div className="grid grid-cols-1 gap-6 @3xl/shell:grid-cols-2">
              {leadershipTestimonials.map((testimonial) => (
                <Card
                  key={testimonial.id}
                  className="h-full rounded-none border-2 border-border-line bg-surf-0 transition-colors hover:border-brand-primary"
                >
                  <CardContent className="flex h-full flex-col pt-6">
                    <div className="flex-1 space-y-4">
                      <Quote className="h-7 w-7 text-brand-primary" />
                      <ExpandableQuote
                        text={testimonial.quote}
                        clampLines={6}
                      />
                    </div>
                    <div className="mt-6 flex items-center gap-3 border-t border-border-line pt-4">
                      <Avatar className="h-10 w-10 rounded-none border border-border-line">
                        {testimonial.avatar ? (
                          <AvatarImage
                            alt={`${testimonial.author} profile photo`}
                            src={testimonial.avatar}
                          />
                        ) : null}
                        <AvatarFallback className="rounded-none bg-synth-volt font-mono text-xs font-bold text-synth-volt-fg">
                          {testimonial.author
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="font-bold text-text-1">
                          {testimonial.author}
                        </div>
                        <div className="break-words font-mono text-xs text-text-3">
                          {testimonial.role}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Team Testimonials */}
          <div>
            <div className="mb-6 flex items-center gap-3">
              <div className="h-[2px] flex-1 bg-border-line" />
              <h3 className="px-3 font-mono text-xs font-bold uppercase tracking-wider text-text-2">
                Teammates &amp; Colleagues
              </h3>
              <div className="h-[2px] flex-1 bg-border-line" />
            </div>
            <div className="grid grid-cols-1 gap-6 @3xl/shell:grid-cols-2 @5xl/shell:grid-cols-4">
              {teamTestimonials.map((testimonial) => (
                <Card
                  key={testimonial.id}
                  className="h-full rounded-none border-2 border-border-line bg-surf-0 transition-colors hover:border-brand-primary"
                >
                  <CardContent className="flex h-full flex-col pt-6">
                    <div className="flex-1 space-y-4">
                      <Quote className="h-7 w-7 text-brand-primary" />
                      <ExpandableQuote
                        text={testimonial.quote}
                        clampLines={5}
                      />
                    </div>
                    <div className="mt-6 flex items-center gap-3 border-t border-border-line pt-4">
                      <Avatar className="h-10 w-10 rounded-none border border-border-line">
                        {testimonial.avatar ? (
                          <AvatarImage
                            alt={`${testimonial.author} profile photo`}
                            src={testimonial.avatar}
                          />
                        ) : null}
                        <AvatarFallback className="rounded-none bg-synth-volt font-mono text-xs font-bold text-synth-volt-fg">
                          {testimonial.author
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="font-bold text-text-1">
                          {testimonial.author}
                        </div>
                        <div className="break-words font-mono text-xs text-text-3">
                          {testimonial.role}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cybersynth-grid px-4 py-16 @min-[40rem]/shell:px-6 @5xl/shell:px-8 @5xl/shell:py-20">
        <div className="mx-auto max-w-4xl border-2 border-border-line bg-surf-1 p-8 text-center @min-[40rem]/shell:p-12">
          <div className="mb-3 font-mono text-xs font-bold text-synth-red">
            {"// 03_INITIATE_HANDSHAKE"}
          </div>
          <h2 className="mb-4 text-3xl font-black tracking-tight text-text-1 @3xl/shell:text-4xl">
            Let&apos;s Work Together
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-base text-text-2 @min-[40rem]/shell:text-lg">
            Building verified AI for learning. Open to strong AI engineering
            roles, plus TUEL walkthroughs and scoped builds.
          </p>
          <div className="flex flex-col justify-center gap-4 @min-[40rem]/shell:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-none border-2 border-border-line bg-synth-volt font-mono text-xs font-bold uppercase text-synth-volt-fg hover:opacity-90"
            >
              <Link href="/contact">
                <Mail className="mr-2 h-4 w-4" />
                Get in Touch
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-none border-2 border-border-line bg-surf-0 font-mono text-xs font-bold uppercase text-text-1 hover:border-brand-primary hover:bg-surf-2 hover:text-text-1"
            >
              <Link href="/recruiter">
                <UserCheck className="mr-2 h-4 w-4" />
                Recruiters
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
