import { createMetadata } from "@/lib/metadata";
import type { ReactNode } from "react";

export const metadata = createMetadata({
  title: "Live Status & Roadmap",
  description: "Explore the portfolio build, recent updates, and ways to use Ozzy.",
  path: "/status",
});

export default function StatusLayout({ children }: { children: ReactNode }) {
  return children;
}
