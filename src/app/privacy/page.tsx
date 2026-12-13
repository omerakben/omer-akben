import { facts } from "@/data/facts";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Privacy Policy",
  description: "How this portfolio handles visitor information and how to ask about your data.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-20 text-text-2">
      <h1 className="text-4xl font-bold text-text-1">Privacy Policy</h1>
      <p>
        You can browse projects and download the résumé without sharing your
        name or email. Please keep sensitive information out of the chat and
        AI Editor.
      </p>
      <h2 className="text-xl font-semibold text-text-1">Ozzy and the AI Editor</h2>
      <p>
        When you use these features, your text may be sent to xAI or OpenAI to
        generate a reply, suggest a follow-up, or edit a draft. Your browser
        stores a conversation ID, sidebar preferences, and brightness settings.
        Someone using the same browser profile may see your conversation.
      </p>
      <p>
        Recent chat history in Upstash Redis expires 24 hours after the last
        save. Ozzy also stores excerpts in Upstash Vector for context. A weekly
        cleanup is scheduled to remove excerpts older than 90 days. Starting a
        new chat changes the conversation ID and does not erase older records.
      </p>
      <h2 className="text-xl font-semibold text-text-1">Contact and email</h2>
      <p>
        Resend delivers contact messages and meeting links. If you ask Ozzy for
        a meeting link, contact details you provide may also be stored in Redis
        for seven days. That limit applies to the Redis record. Email copies
        can remain in the recipient’s inbox.
      </p>
      <h2 className="text-xl font-semibold text-text-1">Site operation</h2>
      <p>
        Vercel hosts the site. Vercel Analytics and PostHog help measure use.
        Sentry helps diagnose errors and performance issues and may collect
        masked session replays. The site uses network information such as IP
        addresses to limit automated requests.
      </p>
      <p>
        For questions or erasure requests, email{" "}
        <a className="text-text-1 underline underline-offset-4" href={`mailto:${facts.personal.email}`}>
          {facts.personal.email}
        </a>.
      </p>
    </article>
  );
}
