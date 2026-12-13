# omerakben.com

Omer Akben’s portfolio brings together AI engineering, education technology, and test automation. Browse the case studies, download a résumé, or ask **Ozzy** how a project works. Ozzy can search the catalog and link directly to the relevant page while you keep reading.

[Portfolio](https://omerakben.com) · [Recruiter overview](https://omerakben.com/recruiter) · [Résumé PDF](https://omerakben.com/assets/Omer_Akben_Resume.pdf) · [Contact](https://omerakben.com/contact)

## Explore the work

| Case study | What to look for |
| --- | --- |
| [Elon AI](https://omerakben.com/projects/elon-ai) | How TUEL AI grounds course answers in sources and gives faculty control. [Public demo](https://tuel.ai/#demo) |
| [North Glass](https://omerakben.com/projects/north-glass) | A contractor’s [customer website](https://www.northglassnc.com/) with service information and contact forms. |
| [Tuel AI Chatbot Builder](https://omerakben.com/projects/tuel-chatbot) | Model selection, retrieval, and sign-in in a chatbot builder. [Source](https://github.com/omerakben/tuel-ai-chatbot) |
| [Tuel Animation Library](https://omerakben.com/projects/tuel-animation-library) | A TypeScript monorepo for React motion components. [Source](https://github.com/omerakben/tuel) · [Documentation](https://github.com/omerakben/tuel/tree/main/docs) |
| [LSB AI Studio](https://omerakben.com/projects/lsb-ai-studio) | Learning tools for business students at Elon University. |
| [DEADLINE](https://omerakben.com/projects/capstone-deadline) | Workspace isolation and audit trails in a Django and Next.js capstone. [Source](https://github.com/omerakben/deadline) |

See the [full project catalog](https://omerakben.com/projects) or [ElonGPT case study](https://omerakben.com/projects/elongpt).

## Run locally

Use **Node.js 26.13.1** from [`.nvmrc`](.nvmrc) and **pnpm 10.28.2** from [`package.json`](package.json). Use the pinned pnpm version for dependency updates as well as installs. The project keeps dependency overrides in `package.json` and commits [`pnpm-lock.yaml`](pnpm-lock.yaml).

```sh
git clone --branch pre-deployment https://github.com/omerakben/omer-akben.git
cd omer-akben
node --version
pnpm --version
pnpm install --frozen-lockfile
```

If your shell resolves a different pnpm version, run the pinned version for each command. For example, use `npm exec --yes --package=pnpm@10.28.2 -- pnpm install --frozen-lockfile`.

### Preview the interface

The [root layout](src/app/layout.tsx) checks for [required configuration](src/lib/ai/env-validation.ts) before rendering. For a UI preview, use these dummy values in a fresh terminal in the project directory. They point the storage clients at an unused local port. Chat, AI editing, email delivery, and persistent storage require working services.

```sh
export XAI_API_KEY=placeholder OPENAI_API_KEY=placeholder
export UPSTASH_REDIS_REST_URL=http://127.0.0.1:1 UPSTASH_REDIS_REST_TOKEN=placeholder
export UPSTASH_VECTOR_REST_URL=http://127.0.0.1:1 UPSTASH_VECTOR_REST_TOKEN=placeholder
export RESEND_API_KEY=re_placeholder
pnpm run dev
```

Open [localhost:3001](http://localhost:3001). Stop the development server before running the release checks. Keep the same environment for the build and tests.

### Connect services

Supply real configuration through the server runtime or a secret manager. Keep credentials out of source control, browser code, and `NEXT_PUBLIC_*` variables.

| Feature | Server configuration |
| --- | --- |
| Model responses and embeddings | `XAI_API_KEY` and `OPENAI_API_KEY` |
| Rate limits, cache, and recent chat history | `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` |
| Conversation retrieval | `UPSTASH_VECTOR_REST_URL` and `UPSTASH_VECTOR_REST_TOKEN` |
| Contact form | `RESEND_API_KEY` and the intended recipient in `OMER_EMAIL` |
| Optional meeting-link email from Ozzy | `ENABLE_CONTACT_COLLECTION=true`, `OMER_ZOOM_LINK`, Redis, and email configuration |
| Scheduled conversation cleanup | `CRON_SECRET` |

Use separate development services for integration checks. Connecting them can send email, store messages, or incur provider charges. See the [privacy page](src/app/privacy/page.tsx) for visitor-facing details.

## How the site works

The Next.js 16.5 App Router serves React 19 pages with TypeScript 6 and Tailwind CSS 4. Radix primitives, Lucide icons, and a [curated technology icon manifest](src/lib/icon-manifest.ts) support the interface.

- **Content.** [Personal facts](src/data/facts.ts), [project records](src/data/projects.ts), and [credentials](src/data/credentials.ts) supply the pages. The [Ozzy knowledge builder](src/lib/agent-knowledge/builders/ozzy-agent.ts) combines portfolio data with conversation instructions. Keep the case studies and Ozzy’s answers consistent when changing a project.
- **Twin Eclipse.** The [brightness slider](src/components/eclipse-slider.tsx) offers seven manual levels and Auto. The [brightness provider](src/lib/brightness-context.tsx) applies the selected mode to the document. The [Ozzy artwork](src/components/shader-blob.tsx) has a static fallback.
- **Sidebar.** Open Ozzy with the launcher or `Cmd/Ctrl + K`. On desktop you can pin and resize the panel from 320 to 800 pixels. The [sidebar provider](src/lib/chat-sidebar-context.tsx) remembers the preferred width and pin state. The [app shell](src/components/app-shell.tsx) reserves space for the visible pinned panel. Smaller screens use an overlay.
- **Chat.** The [chat route](src/app/api/chat/route.ts) streams UI messages through Vercel AI SDK 7. The [Mastra coordinator](src/lib/mastra/agents/coordinator.ts) routes requests and selects the model. The [model configuration](src/lib/ai/model-config.ts) defines xAI as primary and OpenAI as fallback. A [two-step policy](src/lib/mastra/processors/ensure-final-response.ts) lets a tool-only response finish with prose while avoiding a second answer after visible text.
- **Tools.** [Mastra tools](src/lib/mastra/tools.ts) use [server implementations](src/lib/tools/implementations) for project search, navigation, résumé downloads, and contact actions. The [contact form](src/app/api/contact/route.ts) uses Resend and React Email independently of the optional chat collection flow.
- **History.** The browser keeps a thread ID. [Redis](src/lib/memory/redis-memory.ts) stores recent messages for 24 hours after each save. [Episodic memory](src/lib/mastra/memory/episodic.ts) uses OpenAI embeddings and Upstash Vector to retrieve excerpts for the same conversation. [Vercel](vercel.json) schedules a [weekly cleanup](src/app/api/cron/cleanup-memory/route.ts) for excerpts older than 90 days.

## Verify a change

Install the Chromium build expected by the locked Playwright version with `pnpm exec playwright install chromium`. Run a dependency audit and all six project checks before committing.

```sh
pnpm audit
pnpm run lint
pnpm exec tsc --noEmit
pnpm exec vitest run
pnpm run build
pnpm run size
pnpm run test:e2e
```

Use `pnpm test` for interactive development, `pnpm run test:e2e:headed` to inspect browser interactions, and `pnpm run analyze` for bundle analysis.

**Bundle budgets.** [Size Limit](.size-limit.cjs) reads the production build manifests. The route budgets are 40 kB for the homepage, 10 kB for Skills, 15 kB for Projects, and 10 kB for Contact. Shared chunks have a separate 90 kB budget. The calculation excludes root layout files. These limits describe selected JavaScript chunks and cannot establish full page weight or load time.

**Browser coverage.** [Playwright](playwright.config.ts) uses Chromium against a local development server by default. Set `PLAYWRIGHT_PORT` to use another port. After building, run `PLAYWRIGHT_PRODUCTION=1 pnpm run test:e2e` to exercise a fresh local production server. Production API routes use [Redis rate limiting](src/proxy.ts), so the résumé API check needs a reachable test service or compatible fixture. CI starts [the local fixture](scripts/playwright-redis.cjs) on port 3419. To reproduce that setup, run `node scripts/playwright-redis.cjs` in another terminal and set `UPSTASH_REDIS_REST_URL=http://127.0.0.1:3419` before building and testing.

**Chat coverage.** The [browser fixture](src/test-utils/playwright-chat.ts) supplies deterministic chat responses. The [stream integration test](src/app/api/chat/stream.integration.test.ts) exercises Mastra, the route, and the AI SDK client decoder with a simulated model and storage. Verify real provider responses, persistence, and email delivery separately in an authorized environment.

**Accessibility.** [Automated axe scans](e2e/a11y.spec.ts) cover key routes. For UI changes, check keyboard focus, narrow screens, pinned chat, reduced motion, and all eight brightness settings. Record matched measurements and any untested conditions in the [quality log](docs/modern-web-guidance-results.md).

## Release workflow

Branch from `pre-deployment` and target it with a pull request. Review the [quality workflow](.github/workflows/quality-gates.yml) and the [Actions results](https://github.com/omerakben/omer-akben/actions) for the candidate commit. Trusted runs check that the required service credentials are configured. Fork and Dependabot pull requests skip that check. All builds and tests use placeholders and local fixtures.

**Treat merging to `pre-deployment` as a release decision.** A push there triggers the [promotion workflow](.github/workflows/pre-deployment-to-main.yml), which can merge the tested commit into `main`, push a deployment tag, and trigger Vercel production deployment. Verify the deployed revision and smoke-test the public site after promotion.

See [AGENTS.md](AGENTS.md) for project conventions and [CLAUDE.md](CLAUDE.md) for Claude-specific workflows.

## Contact

[Email Omer](mailto:me@omerakben.com) · [LinkedIn](https://linkedin.com/in/omerakben) · [GitHub](https://github.com/omerakben)

## License

MIT License.
