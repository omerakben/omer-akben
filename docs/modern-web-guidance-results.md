# Website maintenance validation — 2026-11-15

Baseline: b55e33d80aad4b92fcd95f81eeee8ab4b6061e53 (pre-deployment; same tree as main 40feb5d). Local branch: feature/security-and-site-maintenance. No push, merge, deployment, external messages or real provider requests authorized for this run.

## Scope and acceptance

Security PR triage and patched dependencies first, followed by PR178 chat scrolling/demo links and PR174 title consistency. Preserve existing branding, personal facts, explicit test skips, all eight brightness modes and byte budgets. Validate keyboard/focus, fast replies, scroll overflow and reduced motion.

## Environment and guidance

macOS arm64; Node 26.13.0 through mise; pnpm 10.28.2 through npm exec. Host pnpm11 ignores package.json overrides and was not used for installation. CI specifies Node22.22.0, unavailable locally; this runtime remains unverified. No global runtime installed.

Shared skill source: 4dd968349e54ca45a05dd5c818fb035c9054b022; skill version 2026_11_09-5bcc021b; CLI 1.0.0. Queried scroll chat messages and respect reduced motion; retrieved motion. Guide requires: "Always respect reduced motion preferences." No custom browser support policy found; preserve existing fallback behavior.

## Baseline evidence

- Dependency audit: 61 findings (1 critical, 15 high, 36 moderate, 9 low); work/audit-baseline.json. Audit counts are registry reports, not verified exploitability.
- Unit tests: 816 passed across 68 files; work/tests-baseline.log.
- Code inspection: chat effect cancels its 100ms scroll on a fast response; pending follow intent is not retained.
- Default title differs from homepage role line.
- First updated production build fails at import-time OpenAI initialization in /api/text-editor without credentials; work/build-security.log. No real secrets loaded.

## Measurements

| Check | Baseline | After | Evidence |
|---|---|---|---|
| Unit tests | 816/816 | 821/821 | work/tests-*.log |
| Registry dependency findings | 61 | 1 low (final) | work/audit-*.json |
| Lint / TypeScript | not run before dependency changes | passed security phase | work/lint-security.log, work/types-security.log |
| Accessibility severity | unmeasured | zero violations in 8 route axe scans and status scan | work/e2e-final.log |
| Brightness / reduced motion | not measured | all eight modes pass with reduced motion and manual position assertions | work/e2e-final.log |
| Build / byte budgets | no clean baseline | passed, five byte budgets preserved | build and size logs |
| LCP / CLS / interaction latency | unmeasured | unmeasured | No speed claim; no matched three-run traces |

No causal claim about the skill's effect. Active implementation time was not separately measured.

## Final verification

- Full Chromium suite: 115 passed, 12 existing explicit/conditional skips, 127 discovered; no new skips. Run: PLAYWRIGHT_BROWSERS_PATH="$PWD/work/browsers" npm exec --yes --package=pnpm@10.28.2 -- pnpm test:e2e --workers=4 --reporter=line.
- Chromium151.0.7922.34, Playwright1.62.1, headless on local dev server; Desktop Chrome test viewport1280x720, no CPU/network throttling. Chat regressions use reduced motion; eight saved brightness modes verified.
- Desktop spot check1440x1000 and mobile390x844; mobile horizontal overflow false. Default document and OpenGraph titles match homepage heading. Screenshots in work/home-final.png and work/home-mobile-final.png.
- Accessibility: all8 route axe checks and status axe check passed with zero reported violations; skills contrast passes all8 modes. This is automated Chromium coverage, not a manual screen-reader audit.
- Unit tests821/821 across69 files; lint and TypeScript passed. Lint excludes only local scratch/browser downloads via --ignore-pattern work/**.
- Production build passed with explicit non-secret local-test-placeholder values; Redis/vector point to loopback. Real provider calls, email, Redis persistence and production middleware integration not verified.
- Brotli byte budgets: Homepage22.53/40kB; Skills5.4/10kB; Projects12.88/15kB; Contact6.04/10kB; shared25.77/90kB. No matched before build, so no byte/performance delta claimed.
- Browser suite initially could not launch until a project-local browser download. Next run timed out on networkidle while chat-history GET awaited placeholder Redis. Migrated remaining browser UI specs to existing deterministic chat fixture; all assertions retained. Request-only resume-download test remains unmocked and passed. This validates UI contracts, not backend services.
- Unit correction: jsdom lacked matchMedia; scoped mock plus reduced-motion assertion added, no production fallback introduced solely for tests.
- Active implementation time was not separately measured. Three validation correction rounds (import-time client, browser/service fixtures, jsdom media mock); counts describe this task, not skill causality.
- Warnings retained: existing Sentry configuration deprecations, Next image-cache warning, Vite future config-loader warning; optional dependency build scripts blocked by pnpm defaults.
- Independent agent plan and code reviews completed; no actionable final findings. Node22CI and live service compatibility remain unverified.

## 2026-11-17 — Cyber-Synth wave review (canvas loop, tabs, tokens)

Baseline: working tree on feature/ai-editor-provider-fix at ed6c397 plus the uncommitted Cyber-Synth redesign. Skill version 2026_11_09-5bcc021b (CLI reports 2026_11_10-47b4c80e available). Guides retrieved: efficient-background-processing, tabs. No custom browser support policy found.

Changes: shared `src/lib/use-canvas-loop.ts` (one rAF and one brightness MutationObserver for all canvases, loop stops off-screen / hidden tab / reduced motion, dt-based time); wave deck eases between channels and cross-fades engines instead of restarting; ARIA tabs with roving tabindex, arrow/Home/End keys and a labelled tabpanel; `--wave-crest` token; +1 `--synth-emerald` darkened; focus-visible no longer forces a 4px radius.

| Check | Baseline | After | Evidence |
|---|---|---|---|
| Lint / TypeScript | pass (reported) | pass | npm run lint, npx tsc --noEmit |
| Unit tests | 828/828 (reported) | 829/829, 70 files | npm test -- --run |
| Build / size / Playwright | pass (reported) | NOT RUN | sandbox denies the local port Turbopack needs |
| +1 emerald text on surf-0 | 4.46:1 | 6.25:1 | computed WCAG ratio |
| Light-mode wave crest vs surf-0 | 1.55–2.13:1 | uses --text-1 | computed ratio; seen in browser with injected token |
| rAF callbacks on /projects (26 canvases) | 26 per frame, always | 1 per frame, visible canvases only | code inspection; not profiled |
| LCP / CLS / interaction latency | unmeasured | unmeasured | no traces taken |

Not verified: globals.css edits in the running dev server (it kept serving a stale stylesheet), 8-mode axe/contrast E2E, mobile GPU behaviour, Safari/Firefox. `focusgroup` from the tabs guide was not used (limited availability; its fallback is a new polyfill dependency) — manual roving tabindex instead. No causal claim about the skill.

## 2026-11-17 (later) — site-wide Cyber-Synth conversion with Codex review

Scope: shared Button/Card/Badge/Input/Textarea, `--radius` tokens set to 0, floating chat and scroll-to-top keys, footer, PageHeader, gradient and pill sweep across subpages, OG images, `/chat` redirect, screenshot reveal on project cards (dynamic import), `qualityProof` floors. Codex (gpt-6.2-astra, read-only) reviewed the plan; its 8 points are in work/codex-review-2026-11-17.md and all were checked against source.

| Check | Result | Evidence |
|---|---|---|
| Lint / TypeScript | pass | npm run lint, npx tsc --noEmit |
| Unit tests | 829/829, 70 files | npm test -- --run |
| Build | 46/46 routes, with non-secret placeholder env (no Upstash vars in this shell) | npm run build |
| Size (brotli) | Home 24.29/40, Skills 5.42/10, Projects 11.13/15, Contact 6.07/10, Shared 25.77/90 kB | npm run size |
| Playwright | 115 passed, 12 skipped (unchanged skips) | npm run test:e2e --workers=4 |
| Visual | 6 full-page screenshots, modes -3, 0, +1, +2 | Playwright script, reviewed by eye |
| LCP / CLS / interaction latency | unmeasured | no traces |

Not verified: 8-mode contrast on routes other than /skills (the only route the contrast spec covers), mobile layouts, Safari/Firefox, real provider/Redis calls, OG image rendering in a share debugger. No guides beyond the earlier two were retrieved for this pass.

## 2026-11-25 — mobile usability pass

Guide retrieved: form-factor-adaptation (skill 2026_11_09-5bcc021b). Measured in the app's browser pane at 375x812 with touch emulation (`pointer: coarse` true), local dev with placeholder env.

| Check | Before | After | Evidence |
|---|---|---|---|
| Homepage controls under 44px (excl. links inside sentences) | 55 of 59 | 13 of 58, before the footer and case-study link fix; not re-counted after | DOM measurement |
| Horizontal overflow, 8 routes at 390px | none | none | Playwright script |
| Pinned sidebar at 375px | page 55px wide | page 375px, overlay | DOM measurement, also on production |
| Lint / TypeScript / unit / Playwright | pass | pass (829 unit, 115 E2E, 12 skipped) | local runs |

Not verified: real iOS/Android devices, Safari, tablet widths, 320px width, safe-area insets (viewport meta has no viewport-fit=cover, so none are needed yet), LCP/CLS/interaction latency. Card title links and Playwright's desktop project are unaffected by the coarse-pointer rule.

## 2026-12-01 — accessibility fixes surfaced by axe 4.14.1

Guides retrieved: color, accessibility (4.5:1 text contrast; a control's visible text belongs in its accessible name, WCAG 2.5.3). `@axe-core/playwright` 4.11.2 → 4.14.1 turned on stricter rules that failed four pages.

| Check | Before | After | Evidence |
|---|---|---|---|
| "Open to Work" badge contrast on /recruiter | 2.21:1 (white on `bg-green-500`, as reported by axe) | 5.48:1 (white on `bg-badge-emerald`) in modes -3 to +3, auto with dark OS and auto with light OS | computed colors read in Chromium by a Playwright script; the token is defined once on `:root`, so the value does not vary by mode |
| `label-content-name-mismatch`: resume link (hero) and resume button | fails | passes; names are "Resume.PDF (download)" and "Download Resume (PDF)" | axe in `e2e/a11y.spec.ts`, Testing Library name queries |
| `label-content-name-mismatch`: LinkedIn and GitHub cards on /contact | fails | passes; name comes from the visible label, value and subtitle plus screen-reader-only "(opens in new tab)" | axe in `e2e/a11y.spec.ts` |
| a11y spec with axe 4.14.1 | 4 failed | 0 failed | Playwright, 115 passed, 12 skipped |
| Lint / TypeScript / unit / build / size | pass | pass (829 unit; Home 24.63/40 kB) | local runs, placeholder env |

Not verified: announcements in a real screen reader (VoiceOver, NVDA), Safari/Firefox, forced-colors mode, the badge on a real phone. Contrast was measured in Chromium only. The pulse dot now animates only under `motion-safe`; reduced-motion behaviour was not observed directly.

## 2026-12-12 — Desktop brightness slider

Baseline `2d2a909df7257a52fc70dad3dff213bf1a720207`. Replace the desktop header dial with a moon, eclipse and sunrise sequence. Keep the seven manual levels and Auto, persistence, the mobile menu and the homepage presets. Check pointer and keyboard input, focus, reduced motion, layout and contrast.

- Modern Web Guidance `4dd968349e54ca45a05dd5c818fb035c9054b022`, skill `2026_11_09-5bcc021b`, CLI 1.0.4. Retrieved `motion`, `slider`, `accessibility`.
- Local macOS arm64, Node 26.13.1, Next 16.4.6, Playwright 1.65.1, headless Chromium 159.0.8154.6, 1440 × 900 at 1×, dark OS preference, no CPU or network throttling, external browser requests blocked, placeholder services. Layout and interaction checks used the development server.
- Before editing, all seven levels worked with Home then ArrowRight, +3 survived reload and the header had no axe findings. Double-clicking the center stayed on neutral. Under reduced motion the knob retained a 300 ms transition. Horizontal document overflow at 1024, 1100, 1280 and 1440 px was 157, 81, 7 and 0 px. The mobile menu slider measured 310 × 44 at 390 × 844.
- Production baseline via `npm run build` and `npm run size` was 24.63 kB home and 25.77 kB shared (Brotli). Over three local loads in one routed context, PerformanceObserver at load + 1700 ms gave median LCP 356 ms (352–356), CLS 0 (0–0) and one long task (1–1). These are lab results.

| Check | Baseline | Desktop eclipse slider |
|---|---|---|
| Manual stops and persistence | Seven by keyboard, +3 retained on reload | All seven by click, drag and keyboard. +2 and Auto retained on reload |
| Auto at the middle | Double-click left the knob on neutral | Double-click or A selects Auto. A single center click or first arrow returns to neutral |
| Motion | 300 ms transition under reduced motion | Zero running scene animations under reduced motion. Normal full sweeps pass through a centered, fully visible eclipse both ways |
| Header axe findings | None | None. Focus outline visible, including in forced colors with a native range and an Auto label |
| Overflow in px at 1024 / 1100 / 1280 / 1440 | 157 / 81 / 7 / 0 | 0 / 0 / 0 / 0. Chat fully in view at 1024 |
| Mobile menu at 390 × 844 | 310 × 44 | 310 × 44. Original mobile component and the separate homepage preset grid unchanged |
| Production LCP median (range), ms | 356 (352–356) | 372 (364–508), up 16 ms. Three runs cannot establish a cause |
| Production CLS and load long tasks, median (range) | 0 (0–0) and 1 (1–1) | 0 (0–0) and 1 (1–1) |
| Size-limit home / shared chunks, Brotli | 24.63 / 25.77 kB | 24.63 / 25.77 kB, no change at reported precision. These budgets exclude parts of the layout. No new dependencies |

Evidence came from Playwright and the production build on loopback. In `e2e/brightness-modes-slider.spec.ts`, ten native-control tests consolidate the previous parameterized div-slider checks. Each stop now has its value, physical alignment and CTA actionability checked. The midpoint test seeks the real CSS transition in each direction. Review led to a forced-colors Auto label and motion assertions. Visual checks covered all eight states at 1× and 3×, including a correction to the half moon, the sunrise horizon and fading endpoint icons.

The system pnpm 11 tried to refresh the installed dependencies and stopped before removal, so the checks used the existing project scripts through npm and the local TypeScript binary. Production load sampling used the load event plus a fixed window after an initial network-idle timeout. No field INP, interaction timings, screen-reader sessions, physical devices, Safari or Firefox measurements. No attribution to the guidance tool.

Final verification passed with `npm run lint`, `node_modules/.bin/tsc --noEmit`, `npm test -- --run` (833 passed), `npm run build` (46 static pages), `npm run size` (all five budgets) and `npm run test:e2e -- --workers=4 --reporter=list` (100 passed, 12 existing skips). No new skips. Local preview files are `ay-gunes.mp4` and `eclipse.png` under `~/Code/lab/codex-tasks/2026-12-12/eclipse-brightness/`. The 36 fps preview samples the production CSS transitions using the Web Animations API with pauses between selections.

## 2026-12-13 — Eclipse timing

Baseline is the uncommitted desktop slider above on `2d2a909`, CSS SHA-256 `dbd6685ff90e0e20f61544f4ff48fb36eaaa6df8b97b80c484170de6a4cfe5b8`. Same Mac, Node, Playwright, Chromium, viewport and development setup as above. Used the same Modern Web Guidance skill revision and retrieved `motion`. Aim for about one second of fully visible eclipse on both end-to-end clicks, preserving dragging, short steps and reduced motion. Before editing, sampling computed ring opacity on the paused browser transition every 5 ms gave 565–865 ms at opacity 1 in each 1430 ms sweep. One step took 380 ms and reduced motion produced no animations.

After the CSS timing change, the same samples gave 585–1515 ms at full opacity in each 2100 ms sweep. That is 930 ms of totality, up 630 ms. The lens still moves through the midpoint. A single step stayed at 380 ms, the drag duration was 90 ms and reduced motion again produced no animations. All ten Chromium slider cases passed, including the new midpoint ±450 ms opacity checks. The spec passed ESLint and the project passed TypeScript. These are browser animation timeline measurements, not field latency. No dependency or client JS changes in this pass. The December 12 recording shows the earlier timing.

## 2026-12-13 — Mobile eclipse slider

Starting from `2d2a909` plus the desktop timing changes above. Before editing, the header SHA-256 started with `d27a7afc` and the slider module with `2031441f`. Same Modern Web Guidance skill and CLI as the desktop pass, with `slider`, `form-factor-adaptation` and `navbar` retrieved for mobile. Check both eclipse directions, tapping, dragging, Auto, all levels, reduced motion, keyboard access, persistence, and menu fit across phone and tablet orientations. Preserve desktop timing and the separate preset grid.

Local development, macOS arm64, Node 26.13.1, Playwright 1.65.1, Chromium 159.0.8154.6 in mobile mode at 2× with touch and a dark OS preference. No CPU/network throttling and nonlocal browser requests blocked. The 390 × 844 menu had a 310 × 44 legacy control with no eclipse or visible Auto button and no axe findings. At 320 × 568 the bottom 10 px of the control fell offscreen. At 667 × 375 it began 159 px below the viewport, with no scroll container. There was no menu or header slider at 768 × 1024, 844 × 390 or 1023 × 768. A desktop slider was visible at 1024 × 768.

The same development checks after the change showed zero document overflow at all eight widths. The slider measured 270 × 44 at 320 × 568, and 310 × 44 on the other six menu layouts. The links now scroll independently, with Auto and the range reachable at the bottom. The menu closes at 1024 px and the desktop control takes over. A tablet rotation check reproduced the open portal covering the desktop layout before that fix.

Two touch tests exercise the native range with Playwright taps and a continuous Chromium touch drag, plus Auto persistence, returning to neutral by touch, short-screen scrolling and the desktop breakpoint. Both sweeps ran 2100 ms, with full ring opacity at 600, 1050 and 1500 ms. Chromium sometimes sent pointerup with no click when tapping the thumb. The mobile check now exercises this path. The mobile menu axe scan had no violations before or after. An additional local production run checked all eight states with axe, a visible 2 px keyboard focus outline, focus return after Escape, and no active slider animations under reduced motion.

Importing the shared CSS module exposed an invalid PostCSS plugin entry in Vitest. Switched the existing plugin to [Tailwind’s documented object form](https://tailwindcss.com/docs/installation/framework-guides/nextjs), keeping the same packages. The obsolete knob CSS and custom drag listeners were retired. The old eight unit cases are now five cases that loop through every phase and test the shared provider, unique IDs and Auto. Lint, TypeScript, 830 unit tests, 46-page build and all size limits passed. Home and shared budgets still report 24.63 and 25.77 kB Brotli, respectively. These numbers do not measure the full layout.

The local chat history service returned 500 with placeholder credentials. The Next.js development issue badge can overlap the left edge on small screens. The production screenshot and touch preview used an empty chat-history fixture using the same pattern as the browser suite. Preview files are `mobile.png` and `mobile-eclipse.mp4` under `~/Code/lab/codex-tasks/2026-12-13/eclipse-mobile/`. The clip samples the production CSS animation at 30 fps with pauses between taps. Physical phones, Safari, Firefox, real provider access and field performance were not verified. No new page-load speed measurements.

Full Playwright run via `npm run test:e2e -- --workers=4 --reporter=list` passed 102 cases with 12 pre-existing skips, including both new mobile cases among the passes.

## 2026-12-13 — Eclipse in the mobile header

Baseline at 01:31 EST is `2d2a909` plus the uncommitted desktop and mobile changes above. Header and slider CSS SHA-256 prefixes were `cc1f4ed2` and `1238d3da`. Same skill source `4dd968349e54ca45a05dd5c818fb035c9054b022`, skill version `2026_11_09-5bcc021b`, CLI 1.0.4. Retrieved `form-factor-adaptation`, `responsive-design` and `navbar`. Check an immediately usable slider, touch targets and all stops, menu sync including Auto, normal and reduced motion, keyboard, accessibility and unchanged desktop fit.

Matched development checks use the same Mac, Node 26.13.1, Playwright 1.65.1 and Chromium 159.0.8154.6 with touch, dark preference, 2× mobile emulation, no CPU/network throttling, nonlocal requests blocked and empty chat history. Before editing, the closed 74 px header showed no slider at 320, 360, 375, 390, 430, 667, 768, 844 or 1023 px. Home was 64 × 64 and chat and menu were each 44 × 44. At 1024 / 1280 / 1440 the slider was 216 / 248 / 248 px wide and 44 px tall. No horizontal page overflow. No header axe violations at 390 × 844.

After the change, one range stays mounted in the closed header through all 12 layouts. Its height is 44 px and the header remains 74 px high. The nine mobile widths above yielded tracks of 152, 192, 195, 210, 250, 320, 320, 320 and 320 px. Home is 48 × 48 below 640 px, then 64 × 64. Chat and menu remain 44 × 44. The three desktop measurements, including the slider positions, matched the baseline. No page overflow or 390 px header axe findings. The menu slider remains available and shares the header selection.

Compact tracks size the native thumb and glass together. A visual check at 397 px exposed a partially covered endpoint icon at the adjacent stop. The icon now fades earlier on tracks narrower than 248 px. Taps on the rendered stops in both directions at 320, 330, 350, 360, 375, 390, 396, 397, 412, 430, 844 and 1024 px selected every manual level. The new browser regression checks all seven stops at 320 px, the Auto round trip through the menu and opening chat. Development screenshots, the local production screenshot `header.png` and `mobile-header.mp4` are under `~/Code/lab/codex-tasks/2026-12-13/eclipse-phone/`. The 7.6 s clip samples actual CSS animation times at 30 fps, with pauses between taps.

On the local Wi-Fi production preview, chromium touch drags in both directions at 320, 390, 430 and 844 px reached every manual level without vertical scrolling. In the 390 × 844 browser, the ring reached opacity 1 at 600, 1050 and 1500 ms of both 2100 ms sweeps. All eight modes passed the header axe check with no active slider animations under reduced motion. Keyboard focus showed a solid 2 px outline, Auto persisted on reload and the menu could switch it back to neutral. The preview serves empty chat history. Real services, physical iPhone, Safari, Firefox, screen readers and field performance were not tested. No new load timing measurements.

The initial lint scan raced Playwright replacing its output directory. A separate rerun passed. TypeScript, Prettier for the edited header, slider and browser spec, 830 unit tests, 46-page production build and all five size budgets passed. Home and shared chunks still report 24.63 and 25.77 kB Brotli. No added dependencies. The Chromium suite passed 103 cases with 12 existing skips. Active work took about eight minutes including spacing and endpoint refinements.

## 2026-12-13 — Release review of drag timing

Baseline is the staged eclipse tree `d21362e` on `2d2a909`. The same Modern Web Guidance skill and CLI as above supplied `slider` and `drag`. Tested locally on the same Mac with Node 26.13.1, pnpm 10.28.2, Playwright 1.65.1 and Chromium 159.0.8154.6 at 1440 × 900, 1×, dark, normal motion, no throttling, empty chat history and nonlocal requests blocked. Check a mouse press above the track that crosses it and ends below, then a keyboard sweep. Before the fix, the crossing left drag mode active and the next sweep took 90 ms. A real drag also took 90 ms and cleared on release outside the track. The goal is a 2100 ms sweep after an unrelated gesture and continued responsive dragging.

The new Playwright case failed at 90 ms before the change and passed after it. The matched browser probe measured 2100 ms after crossing, 90 ms on an actual drag and a cleared drag state after release outside. Only a primary press on the input can now initiate drag timing. The browser still controls value changes and pointer capture. A separate 390 × 844 touch probe with JavaScript requests held back confirmed that the menu button was visible before the brightness provider initialized. The mobile helper now waits for the provider's attribute before tapping. All 14 slider cases passed, including reduced motion and all eight modes. No physical device or field latency measurements were taken in this review.

## 2026-12-13 — Ozzy sidebar resizing

Baseline at 10:42 EST is `c860129`, the same tree as live `d93f439`. Modern Web Guidance source `4dd968349e54ca45a05dd5c818fb035c9054b022`, skill `2026_11_09-5bcc021b`, CLI 1.0.4, guides `navigation-drawer` and `prevent-page-scroll-under-modal-dialog`. Check that a closed chat takes no width, an open pin reserves the saved width, and only an open overlay locks the background. Preserve the saved preference, width, Escape behavior, and desktop restore on reload.

Local development on macOS arm64, Node 26.13.1, Playwright 1.65.1, Chromium 159.0.8154.6. Touch emulation, 2×, dark preference, reduced motion, 390 × 844 and 1440 × 844, no throttling, nonlocal requests blocked and empty chat history. With a saved pin and 520 px width, widening after a mobile load or a mobile close left 520 px of blank margin. Widening an open overlay left body overflow hidden. Narrowing a restored desktop pin and unpinning on desktop both left body overflow visible.

After the fix the same two closed cases each left 0 px reserved, down 520 px. Opening again on desktop restored the 520 px pin without a reload. Widening an open overlay restored scrolling. Narrowing an open pin and unpinning on desktop each locked background scrolling. Ozzy now releases only the lock it acquired. The existing custom overlay and backdrop use the site's body class for keyboard and touch coverage. The native dialog guide's backdrop-only containment depends on browser support for non-scrollable containers, so it was not substituted for that fallback.

The three Playwright cases in `e2e/agentic-sidebar.spec.ts` failed before the change and passed after it. They check the saved preference, measured page inset, scroll behavior with wheel input and both directions across 1023/1024 px. The expanded cases, including reopening, passed all nine runs with `--repeat-each=3`. Both new Vitest cases also failed before and passed after, covering manual pin changes, unmount cleanup and a pre-existing lock.

A local production build with stubbed API responses passed checks for Ctrl+K, Escape, `?chat=open`, pin toggling and resizing through all eight brightness modes with the same chat thread. The pinned and overlay dialog axe scans had no violations. No uncaught page errors. ESLint, TypeScript, 832 unit tests, the 46-page build, all five size budgets and 107 Chromium tests passed with 12 existing skips. Homepage and shared chunk sizes remain 24.63 and 25.77 kB Brotli at reported precision. No dependencies were added. Physical iPhone, Safari, screen readers, live providers and field performance were not tested.

## 2026-12-13 — Homepage beside a pinned Ozzy

Baseline is `fac7c88`. Modern Web Guidance source `4dd968349e54ca45a05dd5c818fb035c9054b022`, skill `2026_11_09-5bcc021b`, CLI 1.0.4, guides `size-aware-styling` and `responsive-design`. Check content fit while dragging, menu and eclipse access, brightness presets, the desktop split, narrow screen and saved pin behavior. Recheck all eight brightness modes, accessibility and build sizes.

Local development on macOS arm64, Node 26.13.1, pnpm 10.28.2, Playwright 1.65.1, Chromium 159.0.8154.6. Light preference, +3, reduced motion, 1×, no throttling, external requests blocked and empty chat history. At 1226 × 945 with a 790 px pin the remaining 436 px pane had 601 px of header overflow. The headline used 323 px inside 173 px, the first preset was 10 px wide and the main element overflowed by 26 px. Baseline screenshot in `~/Code/lab/codex-tasks/2026-12-13/ozzy-layout/before.png`.

After the change the same 436 px pane had 0 px of header overflow (down 601), 0 px of headline overflow (down 150) and 0 px of main overflow (down 26). The first preset measured 88 × 44 px (78 px wider). The homepage and chat headers share a 74 px height. The first card and welcome message start at y = 98 px. See `after.png` for development and `preview.png` for the local production build in the same directory.

A sweep initially found up to 9 px of extra action row width at seven samples near two layout changes. The switch to one row now waits for 40 rem inside the action block. All 100 sampled page widths from 320 through 2300 px then passed the geometry checks for the header, main, cards, visible text and controls alongside a 704 px pin. The wave channel tabs retain their own horizontal scroll. The width cap leaves 320 px for the page at 1024 px, then restores the full 800 px preference on a wide monitor. A 2× Chromium touch check in dark mode passed 15 widths from 320 to 1280 px with chat closed. At 320 × 568 both menu and full-screen chat opened and closed by touch.

The local production build passed a mouse drag in both directions at 11 positions from 320 to 800 px on a 1440 px viewport. The page edge met the panel at every stop. The scroll-to-top button remained usable. At 1226 × 945 the eight presets synced with the header, axe found no violations on any of the eight modes, and the keyboard could operate the slider, open the menu and return focus on Escape. No uncaught page errors in the drag check. The reduced motion test caught a blank WebGL canvas before the fix. It now verifies one still frame with no animation loop.

Local Codex review caught the navigation sheet remaining over mobile chat after narrowing from a pin. Confirmed two dialogs before and only Ozzy with a focused input after the change. The other two review items aligned drag coordinates with the page's scrollbar-aware width and restricted hover scaling to normal motion. All five new Playwright cases passed 15 runs with `--repeat-each=3`.

With normal motion at 1440 × 900 in mode 0, a 64-step drag from 790 to 320 to 800 px left a maximum 0 px gap between the page and divider over 77 observed animation frames. This is a geometry check. No load, interaction latency or field measurements were taken. About nine minutes from baseline capture through the layout and review fixes. The final run passed ESLint, TypeScript, 832 unit tests, the 46-page build, all five size budgets and 112 Chromium cases with 12 existing skips. Home grew by 0.17 kB to 24.80 kB Brotli and shared chunks stayed at 25.77 kB. No dependency changes. Physical iPhone, Safari, Firefox, screen readers and live providers were unverified.
