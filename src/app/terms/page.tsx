import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Terms of Use",
  description: "Terms for using this portfolio and following links to other websites.",
  path: "/terms",
});

export default function Terms() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-20 text-text-2">
      <h1 className="text-4xl font-bold text-text-1">Terms of Use</h1>
      <p>
        Content is provided “as-is” without warranties. Use at your own risk. We
        are not liable for indirect damages. Links to third-party sites are for
        convenience.
      </p>
    </article>
  );
}
