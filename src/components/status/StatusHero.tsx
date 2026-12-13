import { Button } from "@/components/ui/button";
import type { StatusData } from "@/data/status";

type StatusHeroProps = StatusData["hero"] & {
  onOpenChat: () => void;
};

export function StatusHero({
  title,
  subtitle,
  resumeHref,
  onOpenChat,
}: StatusHeroProps) {
  return (
    <section
      aria-labelledby="status-hero-title"
      className="w-full border-b border-border-line bg-surf-0 py-16 sm:py-20"
      data-testid="status-hero"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-text-3">
          Production build snapshot
        </p>
        <h1
          id="status-hero-title"
          className="mt-4 text-4xl font-bold tracking-tight text-text-1 sm:text-5xl"
        >
          {title}
        </h1>
        <p className="mt-4 text-lg text-text-2 sm:text-xl">
          {subtitle}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <Button type="button" size="lg" onClick={onOpenChat}>
            Open Chat
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={resumeHref} download>
              Download Resume
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
