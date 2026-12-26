import { CustomTechIcons } from "@/components/custom-tech-icons";
import styles from "@/components/tech-marquee.module.css";
import {
  technologiesRow1,
  technologiesRow2,
  type Technology,
} from "@/data/technologies";
import { getIconBySlug } from "@/lib/icon-manifest";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

function TechLogo({ technology }: { technology: Technology }) {
  const { iconName, name, colorClass } = technology;
  const icon = getIconBySlug(iconName);
  const wrapper = `block size-9 shrink-0 md:size-11 ${colorClass}`;

  if (iconName === "visualstudiocode") {
    // This SVG is a reviewed, repository-owned literal, not remote markup.
    return (
      <span
        aria-hidden="true"
        className={`${wrapper} [&>svg]:size-full`}
        dangerouslySetInnerHTML={{ __html: CustomTechIcons.vscode }}
      />
    );
  }

  return icon?.path ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={wrapper}>
      <path d={icon.path} />
    </svg>
  ) : (
    <span aria-hidden="true" className={`${wrapper} grid place-items-center border border-border-line font-bold`}>
      {name.charAt(0)}
    </span>
  );
}

function TechRow({ technologies, direction }: { technologies: Technology[]; direction: "left" | "right" }) {
  return (
    <div className={styles.rail}>
      <div className={styles.track} data-tech-track={direction}>
        {[false, true].map((copy) => (
          <ul
            key={copy ? "repeat" : "original"}
            aria-hidden={copy || undefined}
            className={copy ? `${styles.logos} ${styles.copy}` : styles.logos}
          >
            {technologies.map((technology) => (
              <li key={technology.iconName} title={technology.name}>
                <TechLogo technology={technology} />
                <span className="sr-only">{technology.name}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function TechMarqueeSection() {
  return (
    <section aria-labelledby="portfolio-stack" className="border-t border-border-line bg-surf-0 px-4 py-8 @min-[40rem]/shell:px-6 @5xl/shell:px-8">
      <div className={`${styles.section} mx-auto max-w-7xl`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
          <h2 id="portfolio-stack" className="text-xl font-bold text-text-1">Technologies I work with</h2>
          <div className="flex flex-wrap items-center gap-x-5">
            <label className={`${styles.pause} inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-2`}>
              <input type="checkbox" className="size-4 accent-brand-primary" />
              Pause logo animation
            </label>
            <Link href="/skills" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-1 underline underline-offset-4">
              Explore my skills <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
        <div className="space-y-4">
          <TechRow technologies={technologiesRow1} direction="left" />
          <TechRow technologies={technologiesRow2} direction="right" />
        </div>
      </div>
    </section>
  );
}
