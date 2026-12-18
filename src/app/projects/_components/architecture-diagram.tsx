import type { ReactNode } from "react";

export function ArchitectureDiagram({ children, id, title }: {
  children: ReactNode;
  id: string;
  title: string;
}) {
  const hintId = `${id}-scroll-hint`;

  return (
    <>
      <p id={hintId} className="mb-2 text-xs text-text-3">
        Scroll horizontally if the diagram is wider than your screen.
      </p>
      <div
        aria-describedby={hintId}
        aria-label={title}
        className="overflow-x-auto rounded-lg border border-border-line bg-surf-0 p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-6"
        role="region"
        tabIndex={0}
      >
        <pre className="whitespace-pre font-mono text-xs text-text-2 sm:text-sm">
          {children}
        </pre>
      </div>
    </>
  );
}
