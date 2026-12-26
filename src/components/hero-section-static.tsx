import styles from "@/components/hero-section-static.module.css";
import { Button } from "@/components/ui/button";
import { facts } from "@/data/facts";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function HeroSectionStatic() {
  return (
    <section aria-label="Introduction" className="bg-surf-0 px-4 py-6 @min-[40rem]/shell:px-6 @min-[40rem]/shell:py-16 @5xl/shell:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-5 @min-[40rem]/shell:gap-9 @5xl/shell:grid-cols-[1fr_1fr] @5xl/shell:gap-14">
        <div className="min-w-0">
          <p className="mb-2.5 font-mono @min-[40rem]/shell:mb-5 text-sm font-semibold text-text-2">
            {facts.personal.fullName} / Full-stack AI engineer
          </p>
          <h1 className="max-w-[13ch] text-balance text-[clamp(2.25rem,1.25rem+4cqi,4.5rem)] font-black leading-[1.02] tracking-tight text-text-1">
            I build AI systems that show their sources.
          </h1>
          <p className="mt-3 max-w-[52ch] @min-[40rem]/shell:mt-5 text-pretty text-base leading-relaxed text-text-2 @min-[40rem]/shell:text-lg">
            I founded TUEL AI and built a tutor at Elon University that lets students trace answers back to their course materials. I bring {facts.professional.yearsOfExperience} years of test automation to the systems I ship.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 @min-[40rem]/shell:mt-7 @min-[40rem]/shell:gap-3">
            <Button asChild className="min-h-11 rounded-none bg-synth-volt px-4 font-semibold text-synth-volt-fg hover:opacity-90">
              <Link href="/projects" aria-label="View projects by Omer Akben">
                View projects <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11 rounded-none bg-surf-0">
              <a href="/assets/Omer_Akben_Resume.pdf" download="Omer_Akben_Resume.pdf">
                <Download aria-hidden="true" className="size-4" /> Download résumé
              </a>
            </Button>
          </div>
          <Link href="/recruiter" className="mt-1 @min-[40rem]/shell:mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-text-2 underline underline-offset-4 hover:text-text-1">
            For recruiters <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <figure className={`${styles.productPreview} min-w-0 overflow-hidden rounded-xl border border-border-line bg-surf-1`}>
          <Image
            src="/elon_ai_img/elon_ai_img.png"
            alt="Elon AI product preview"
            width={1968}
            height={1081}
            sizes="(min-width: 1280px) 42vw, (min-width: 768px) 85vw, 96vw"
            preload
            className="block h-auto w-full"
          />
          <figcaption className="flex flex-wrap items-center justify-between gap-x-3 px-4 py-3 @min-[40rem]/shell:px-5">
            <div className="min-w-0">
              <p className="font-semibold text-text-1">Elon AI</p>
              <p className="text-sm text-text-2">A course tutor with clickable citations.</p>
            </div>
            <Link href="/projects/elon-ai" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-text-1 underline underline-offset-4">
              Read the case study <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
