# Monday release · December 14, 2026

## Decision

The candidate targets `pre-deployment`. A merge there can publish the site automatically. Keep the pull request in draft until the preview, hosted checks and release decision are complete.

## Reconciliation on December 13

The starting tree at `pre-deployment` (`fc7b434`) matched production branch `main` (`9c6fa61`). The audit covered 41 remote heads before the candidate was pushed.

| Heads | Disposition |
| ---: | --- |
| 2 | Release branches |
| 11 | Already ancestors of staging |
| 10 | Equivalent changes by individual or aggregate patch comparison |
| 2 | Earlier solutions superseded, including the work tracked by #174 and #178 |
| 4 | Older dependency update branches |
| 1 | Historical maintenance plan on `claude/plan-maintenance-4hdad` |
| 11 | Open pull requests covered below |

- [#207](https://github.com/omerakben/omer-akben/pull/207) supplied the sidebar work. Its conflicts with [#208](https://github.com/omerakben/omer-akben/pull/208) were resolved with the Twin Eclipse header and the responsive sidebar in the same layout.
- Dependency PRs #196 through #205 target `main`. The candidate includes their upgrades or newer compatible releases in a single lockfile. AI SDK 7 uses its v7 Mastra adapter and a shared provider contract. Sentry 11 uses the new monitoring configuration. All new direct versions were selected with a three-day release cooldown.
- After a successful promotion, recheck each open PR against the deployed tree before closing it as superseded. Preserve unique work and coordinate branch removal separately. No historical branch or visitor data was deleted.

## What to check at release

1. Confirm that the preview and the GitHub checks refer to the proposed revision. Require the production build, all five JavaScript budgets, both test suites, strict types, lint and a full dependency audit. The [measurement log](../modern-web-guidance-results.md) describes the local evidence.
2. Exercise Ozzy with an introduction, TUEL, qualified academic outcomes, a résumé request, a follow-up that depends on the previous answer and a fresh conversation. Inspect rendered answers and destinations for fabricated or repeated text. Verify the AI Editor with sample text. Keep live email delivery separate from synthetic tests.
3. Verify the Vercel targets. Preview and Production metadata included the two provider keys, both Redis and Vector settings, Resend, the contact feature flag and the cron credential on December 13. Presence cannot verify values, provider balances, flag state or scheduled execution. Missing cron authorization now fails closed.
4. Confirm the release decision before merging. The staging workflow validates required GitHub settings and runs the same gates as the PR. Playwright runs the compiled production build with test services. The merge job rejects a superseded staging revision or a merge whose tree differs from the tested tree.
5. Confirm the production deployment revision and tag. Check the homepage, project links, résumé PDF, contact form navigation, Ozzy and AI Editor. Monitor response failures, rate limits and the next weekly cleanup. Recheck GitHub dependency alerts against the new default branch.

## Operational limits

- The meeting-link tool requires a visitor-supplied recipient and consent. Quotas apply to hashed IP and recipient keys, five per day each. A separate rolling ceiling of 50 attempts across the site limits automated meeting-link email. Failed deliveries consume slots. Missing quota service blocks automated sends.
- Anonymous history requires a random thread identifier. Older nonconforming thread identifiers start a fresh chat. Existing copies of historical data are unaffected. New contact writes no longer create a separate unbounded email timeline. Historical retention needs a separate data review.
- Browser fixtures verify the interface and the API contract. They cannot establish provider output quality, production rate-limit behavior, physical phone behavior or successful email delivery.

## Rollback

Record the current healthy production deployment and revision before promotion. If a regression affects users, obtain release authorization and restore the last verified Vercel deployment. Check the production alias, PDF, chat and contact paths. Follow with a revert through a new branch from staging and the same checks so the repository matches the live site. Preserve deployment tags and avoid force pushes.
