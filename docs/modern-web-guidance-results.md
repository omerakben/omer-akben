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

## 2026-12-13 — Twin Eclipse

Baseline recorded before implementation on `c860129` (current remote pre-deployment), independent of the pending sidebar branch. Replace Ether at the six existing placements with the supplied style 2 shader. Check the four phase landmarks, brightness including Auto, Core input, responsive sizing through hydration and pinning, touch, offscreen work, context loss and recovery, motion preference, repeated mounts and a long chat. Preserve navigation, launcher shortcuts, fader and deck.

Local macOS arm64, Node 26.13.1, pnpm 10.28.2, Next 16.4.6 production build with placeholder services, Playwright 1.65.1 and headless Chromium 159.0.8154.6. Compare three new contexts per viewport, 1440 × 900 at 1× and 390 × 844 at 2× with touch, dark OS preference, normal motion, no CPU or network throttling, local requests only, mocked chat. Modern Web Guidance source `4dd968349e54ca45a05dd5c818fb035c9054b022`, skill `2026_11_09-5bcc021b`, CLI 1.0.4. Retrieved `efficient-background-processing`, `motion`, `accessibility` and `performance`. The gated canvas-html guide was inapplicable to a procedural WebGL shader.

Before edits, the live file study completed its 12 s cycle, including the moving rim and reflection, the dark clearance and the 16–72 px sample row. The baseline site requested six WebGL contexts on home, including probes, and 67 for 30 user/assistant pairs. Chromium evicted older contexts on both viewports. A preliminary run timed out waiting for network idle with follow-ups unmocked. The matched runs below stub both chat endpoints and the local analytics script. Baseline axe scans of the closed homepage returned zero WCAG A/AA findings at both widths. The old reduced-motion path skipped its first WebGL draw.

### Result and evidence

All six marks use one detached WebGL canvas and one animation clock. The fragment source matches the supplied `hybrid.glsl` after whitespace normalization. The vertex shader uses centered, Y-up coordinates. With style 2, the loop and glint come entirely from the study. A 2× backing store matches its actual-size row. A visible 16 px tile serves both the thinking indicator and every visible assistant avatar. The 0.22 s frame is the reduced-motion pose. The browser repaints it for changes to the resolved theme or layout. The four local WebP posters use that same pose at 72 or 16 CSS px and day 0 or 1, switching at the site's light-theme boundary when WebGL is unavailable.

The 580 px pinned shell initially exposed a 1025 px header behind the sidebar. The hero, header and header slider now use the width of the existing app shell at their previous breakpoints. The Core's breathing transform now affects just the art, keeping its native button and focus outline still. No sidebar state, pinning logic, wave deck logic, chat requests or pending sidebar commits were imported. This work touches some of the same UI files as the pending sidebar branch. Reconcile the shared breakpoints if that branch lands first.

The local evidence folder is `build/twin-eclipse/` in the feature worktree. Screenshots and test logs there are ignored by Git. The following checks ran on the local production build, except where noted.

- All 30 comparisons of six placements at 0, 2, 6, 10 and 12 seconds matched the shape, reflections, glint and clearance of the live study. The comparison harness held the time uniform at each landmark and used the −3 preset. Normalized per-image RMSE ranged from 0.00210 to 0.00413. The shader's grain reads pixel coordinates, which differ by position in the strip. See `all-compare.cjs`, `pixel-differences.log` and `comparison.png` (study on top). In a separate unmodified timing run on Chromium with Apple M4 Max Metal graphics, the first wrap occurred after 12009.5 ms, from 11.9828 s to 0.0162 s. Mouse movement affected the Core.
- The 1440 × 900 desktop and 390 × 844 touch emulation each passed all eight fader settings, including the system-resolved Auto level. Each of the 16 homepage scans and both reply scans returned zero axe WCAG 2.0/2.1 A/AA violations. No browser errors, hydration warnings, context eviction or GPU readback warnings appeared during this Metal review. See `review.log`, `desktop.png`, `totality.png`, `desktop-day.png`, `pinned.png`, `phone.png`, `phone-day.png`, `phone-thinking.png` and `phone-reply.png`.
- With JS initially held, the home, Core and launcher dimensions matched after hydration at 320, 390, 640, 1023, 1024 and 1440 px. Home measured 48 or 64 px, Core hidden or 72 px, launcher 27 or 36 px. The 44 and 56 px launcher buttons remained intact. A pinned resize at a fixed 1360 px viewport crossed both thresholds at 570, 850 and 1030 px of usable width. The chat title measured 20 px and the two assistant marks were 16 px in 32 px circles. Keyboard, touch, click, shortcuts, overlay, repeated open/close, dynamic reduced motion and recovery after forced context loss passed. See `lifecycle.log`, `fallback.png` and `e2e-dev.log`.
- Initial automation did not produce visibility events. A separate two-tab Chromium run without focus emulation recorded 66 draws on hide and still 66 on returning 1824 ms later, then 120 after resuming. Scrolling the Core out of view reduced the home draw count from 90 to 60 in one second. See `background.log` and `lifecycle.log`.

### Matched local measurements

Medians and ranges from three fresh contexts per viewport per build with the same headless Chromium settings, `--enable-unsafe-swiftshader`, mocked history, follow-ups and analytics. The measurement harness observed resource entries, long tasks and layout shifts during initial load and counted WebGL calls for a one-second window after settling. Evidence is in `probe.cjs`, `baseline.jsonl` and `after.jsonl`. These lab observations do not establish field performance, INP or a causal effect of the guidance.

| Metric | Before | After | Median change |
| --- | ---: | ---: | ---: |
| Desktop LCP (ms) | 372 (48–396) | 184 (184–184) | −188 |
| Phone-width LCP (ms) | 312 (308–316) | 184 (184–184) | −128 |
| Desktop longest task (ms) | 187 (185–196) | 111 (100–112) | −76 |
| Phone-width longest task (ms) | 126 (126–130) | 113 (113–113) | −13 |
| CLS, both widths | 0 | 0 | 0 |
| Desktop home draws/s | 180 (180–180) | 90 (90–90) | −90 |
| Phone-width home draws/s | 120 (120–122) | 60 (60–60) | −60 |
| Decoded JS resource bytes, both widths | 2,179,995 | 2,183,385 | +3,390 |
| Homepage size-limit (Brotli kB) | 24.63 | 24.57 | −0.06 |
| Shared size-limit (Brotli kB) | 25.77 | 25.77 | 0 |

The closed page requested one WebGL context instead of six. The 60-message fixture went from 67 requests with eviction to one with no eviction. A single long-thread sample dropped from 472 to 120 draws/s on desktop and from 360 to 90 at phone width. The readback warning appeared under software rendering both before and after. In a separate eight-mark experiment the plain canvas strip took about 0.13 ms of JS time per frame under Metal and 3.92 ms under software rendering. The bitmap variants also warned under software rendering. The integrated Metal checks above supported keeping the single shared strip. No CPU pixel reads are requested by the site. No dependencies changed.

### Repository gates and limits

All six gates passed with the pinned workspace tools. `pnpm run lint` and `pnpm exec tsc --noEmit` had no findings. `pnpm test` passed 831 cases in 71 files. `pnpm run build` generated 46 pages. `pnpm run size` passed all five budgets. The original server occupied port 3001. An ignored Playwright config used the repository's Chromium project with the worktree server on 4832 and mapped the two hardcoded localhost test URLs there. `pnpm run test:e2e --config=build/twin-eclipse/playwright.cjs --workers=4 --reporter=list` on the development server passed 105 cases with 12 pre-existing skips, including all 20 active Core, light, motion, fallback and chat integration cases among the passes.

The first isolated baseline builds lacked required provider settings. All completed builds used non-secret placeholders. An additional full run with `LOCAL_PORT=4831` against the local production build passed 104, skipped 12 and failed the résumé API check. Production rate limiting attempted to reach placeholder Redis and returned HTTP 500. The same API returned 200 on the normal development server and the file download test passed. Local Next also logged the existing custom Cache-Control and ServerResponse listener warnings. Live Redis, paid AI providers, physical iPhone Safari, Firefox, assistive technology and field metrics were not verified. The loopback preview on 4833 serves local chat fixtures, with a delayed sample reply, and an empty local analytics script. No real chat requests are needed.

About 18 minutes elapsed from reference playback through the first verification, including two layout and interaction corrections. The original checkout and reference are unchanged.

### Release checks

Removing the Redis placeholders let the résumé API run but caused the page layout to fail its required configuration check. That run was stopped. For a full production-build repeat on port 4834, a loopback fixture served the rate limiter's sliding-window requests and acknowledged its analytics writes. Two successive résumé requests returned HTTP 200 with 59 and 58 requests remaining. The Chromium suite passed 105 cases with the same 12 skips, including a successful résumé download among the passes. This run checks the app with a simulated service. It does not verify hosted Redis. See `e2e-prod-fixture.log` in the local evidence folder.

Separate desktop and phone-width checks opened the Core and the chat deep link, respectively. Both showed the title, thinking state and first assistant reply with local message fixtures. No page errors or horizontal overflow occurred at either width.

Without the explicit SwiftShader launch flag, all 36 focused navigation and shader tests passed. After tightening the Core's accessible name assertion, the default graphics run of the full production-build suite also passed 105 tests with 12 existing skips. See `default-headless.log` and `e2e-prod-default.log`.

### Release review

Baseline is the staged tree `b37ff2a` on `c860129`. Same Mac, tools and guidance revision as above. Retrieved `efficient-background-processing` and `motion`. Check the phase after every mark has zero width, repeated cleanup across sessions and the neutral poster handoff. In unthrottled Chromium on Metal at 1440 × 930, 2×, with reduced motion and local chat fixtures, compare the same 0.22 s pose in opaque pixels (alpha above 245). The night posters at brightness 0 differed from the live neutral shader by 0.06852 and 0.06903 normalized RGB RMSE for the Core and reply respectively. The site applies saved levels after hydration and includes the plus sign on positive levels.

The neutral posters now use lossless WebP exports from the live shader at daylight 0.5. At the same thresholds, normalized errors fell to 0.00017 and 0.00035. Only the matching background is used for a given size and resolved level. The default 144 × 144 neutral asset is 22,914 bytes and the 32 × 32 variant is 2,290 bytes. The existing page still applies a saved non-default theme after hydration.

Two regression tests failed before the fixes. The clock jumped from 0.5 to 9 s after a zero-width interval and a repeated cleanup created three WebGL programs across two sessions. Animation now stops before advancing when the visible set has no drawable width. Cleanup checks mark identity. Both tests pass. The launcher and its artwork use the same viewport breakpoint, the Home link has explicit dimensions, and the dot delays are defined in global CSS. The 2× cap is unchanged. Context restoration retains the visible set so it can repaint without waiting for another intersection. Physical phone rendering cost remains unmeasured.

All six gates passed again after review. Lint and strict types were clean. All 833 tests in 71 unit test files passed. The build produced 46 pages, with all five size budgets passing. Chromium passed 105 browser tests on development and 105 on the production build with the local service fixture, with 12 existing skips in each run. The unthrottled Metal repeat passed both widths and all eight brightness settings with no recorded browser errors or axe findings. The timer wrapped from 11.9995 to 0.0328 seconds. Local evidence is in the `final-*.log` files.

### PR palette review

Baseline `e3aab78` with the same environment, tools and guide source. Retrieved `color` and checked existing brand and accent variables. They swap from green and blue to blue and green in light themes, which would reverse the two approved drops. Move the study's exact normalized RGB values to dedicated CSS tokens. Keep the study's lighting vectors and daylight interpolation intact, sample the palette outside the frame loop and repeat the 30 landmark comparisons, all brightness settings, fallback, reduced motion and six gates. The pre-change landmark error range was 0.00210–0.00413.

The 16 palette uniforms are loaded from CSS custom properties once per WebGL program. Missing or malformed values leave the poster intact. The two new unit cases failed before binding and passed afterward. All 30 integrated PNGs were byte-identical to their pre-change counterparts, across six placements and five timestamps. Normalized RMSE against the original study ranged from 0.002096 to 0.004130. See `palette-differences.log`, `palette/` and `palette-review.log` in the evidence folder. Both widths passed all eight brightness settings with zero axe findings and no recorded browser errors. The new neutral comparison measured 0.00017 and 0.00035. All 835 unit tests passed, along with lint, strict types, the 46-page build, all five size budgets and the Chromium production-build run (105 passed, 12 existing skips).

The development run also passed 105 cases with 12 existing skips. Logs for the final gates use the `palette-` prefix.

## Monday release review • December 13, 2026

Baseline `fc7b434` (same tree as production branch `9c6fa61`). Combine the pending
sidebar work with Twin Eclipse and verify navigation, keyboard access, saved
widths, contact and recruiter paths, document landmarks and chat. Compare
production builds with placeholder services on this Mac, Node 26.13.1,
pnpm 10.28.2, Playwright 1.65.1, Chromium 159.0.8154.6, headless, 1×,
unthrottled CPU and network. Check 390 × 844 and 1280 × 900, including a
wide pinned sidebar, all brightness settings and reduced motion. Use three
matched loads for lab timing and layout shift. Review route budgets separately.
Shared skill revision 4dd968349e54ca45a05dd5c818fb035c9054b022, CLI 1.0.4.
Retrieved `navbar`, `size-aware-styling` and `accessibility`.

### Local comparison and fixes

Also retrieved `html`, `forms`, `accessible-error-announcement`, `dialog` and `js`.
The header adapts to its container. Active navigation uses a visible underline
and `aria-current`. The status action uses a button. Each page uses the shell's
main landmark. The sidebar keeps Radix focus management because it can switch
between a modal overlay and a pinned panel without remounting the conversation.
Contact fields reference their own errors and failed submits focus the first
invalid field. The editor cancels superseded or dismissed edits.

Median of three fresh Chromium contexts per case with reduced motion, on
local production servers. The saved pin requested 800 CSS pixels. The local
collector sums shifts without recent input during the short load window.
The timings are unthrottled lab observations with variable compilation caches
and machine load. They do not establish a field performance change.

| Viewport | Saved pin | LCP before / after (ms) | Layout shift before / after | Page width before / after (px) |
| --- | --- | --- | --- | --- |
| 1280 × 900 | No | 216 / 208 | 0 / 0 | 1280 / 1280 |
| 390 × 844 | No | 180 / 184 | 0 / 0 | 390 / 390 |
| 1280 × 900 | Yes | 44 / 192 | 0.909 / 0.050 | 480 / 480 |
| 1024 × 945 | Yes | 192 / 192 | 1.206 / 0.042 | 224 / 320 |

The wide pinned case had a slower median paint. The baseline varied from
44 to 196 ms. The narrow pinned case now keeps the heading and buttons inside
the available page. All 18 homepage checks on each build had zero axe findings
and no recorded browser errors. These included every brightness preset on
both unpinned viewports and neutral on both pinned viewports.

Brotli sizes in kB changed from 24.57 to 24.74 for Home, 5.45 to 5.45 for
Skills, 11.17 to 11.16 for Projects, 6.06 to 6.54 for Contact and 25.77 to
25.78 for shared chunks. All five budgets passed. These measurements exclude
root layout chunks.

An initial release test caught focus moving away from the opening button on
Escape. Deferring initial focus to the focus scope fixed it. Reopening a
completed answer now also reuses its suggestions. The final frozen install,
full and production audits, ESLint, strict TypeScript, 897 tests in 81 files,
production build and all 128 Chromium tests passed without skips. The browser
suite used the lockfile's Playwright 1.65.2 with local service fixtures.
Evidence on the test machine is under `work/monday/` in `control.json`,
`after.json`, the matching screenshots and `*.release.*` logs. Physical
device, WebKit and field metrics were not measured.

An additional sweep used the header slider keyboard controls on 23 routes
at 390 and 1280 CSS pixels wide. All 368 combinations of route, width and
brightness had one main landmark and one main heading, with no page overflow
above one pixel or browser errors. The 71 additional axe scans covered
neutral on every desktop route and every brightness mode on six mobile
routes (Contact, Recruiter, Status, Privacy, Terms and Elon AI). No violations
were reported for the selected WCAG 2.0 and 2.1 A/AA tags. The local evidence
is in `work/monday/routes.json`.

### Live-preview follow-up

On the first preview, `3477c23`, ten synthetic Ozzy turns streamed to
completion. The final follow-up recalled the requested label and two projects.
A separate thread did not recall the label. The introductory answer used
Omer's voice, one example mixed pre-TUEL and later roles, and the generated
résumé link selected the Drive viewer. The prompts now use the career dates,
distinguish the assistant from the founder, and avoid attributing exam
outcomes to the product. The meeting email and the assistant use the site PDF.

The preview editor returned HTTP 503. Seven new cases reproduced that status
with the real AI SDK validator and a mock model. Separating application
instructions from the visitor's draft made all seven reach the model.
The SDK now requests that providers disable storage of the edited draft.

Following the `html` guide, successful résumé tool results get a native
download link even if the assistant only writes a sentence. A matching
Markdown link suppresses a duplicate. A fixture exercised both reply shapes
in each brightness mode at widths 390 and 1280. All 16 dialog scans found
one download per reply, no browser errors and no axe findings in the selected
WCAG tags. The real local download matched the 129,384-byte public PDF.

The follow-up passed lint, types, 911 tests in 82 files, the 46-page build,
five size budgets and 129 production-build browser tests. Both audits were
clear. Projects now measures 11.11 kB. The other four sizes were unchanged.
See `work/monday/pdf-check.json`, `editor-before.log`, `editor-after.log`
and the `*.verified.*` logs. Timing measurements above concern the first
candidate. The follow-up did not repeat field or performance measurements.

### Provider retest on December 13

Five synthetic questions in one conversation on preview `6c3799b` produced
five complete replies. All returned HTTP 200. None repeated text, showed a
stream error or used the built-in fallback. The introduction identified Ozzy
as the assistant. The exam average carried the weekly-user qualifier, and
the answer about earlier work used Fannie Mae and Xsolis. The résumé tool
and the Markdown both returned the site PDF. The example about checking a
course document agrees with [TUEL’s explanation of source citations](https://tuel.ai/blog/source-citations-academic-integrity).

The median wait for first text was 4.07 seconds, with a range of 0.74 to
5.66 seconds. The first ten turns had a 1.97 second median. These small
samples used different questions and include network time. They cannot
establish a performance trend. AI Editor corrected both grammar errors
and preserved the meeting request in 2.00 seconds (HTTP 200). No email
was sent. The live responses did not identify which provider served them.

After these requests, the review changes standardized the description of
QA experience and made malformed JSON return 400. Local tests exercise the
SDK with simulated primary failure and missing credentials. The live sample
belongs to `6c3799b`. See `work/monday/retest-ai.md` for the transcript and
`work/monday/AI-review.md` for the review.

## 2026-12-24: Work-first homepage and Projects

The previous homepage gave the eight-stop brightness controls and telemetry
a full hero column and placed the wave and technology marquee before the
work grid. Project previews were requested on hover or focus. The review
candidate gives that hero space to the existing Elon AI product screenshot,
puts three other projects before the wave, and displays available project
images without hover. The gallery retains role and technology filtering,
with the long technology list collapsed by default.

Verified visually at 1440 px and 390 px using a local production-mode
Chromium build. The mobile introduction showed the projects and résumé
actions before the screenshot; the Projects filters and gallery fit without
horizontal scrolling. These checks do not substitute for testing with
assistive technology or on every browser. The first two added browser tests
failed on the original views for the expected reasons. Bundle-size checks
on the standard production build measured 24.86 kB for Home (40 kB limit)
and 11.6 kB for Projects (15 kB limit), Brotli compressed. The test
environment reused existing dependencies and placeholder service
credentials; hosted CI will verify a clean lockfile install.

## Elon AI case study · local review · 2026-12-24

Baseline `9bb34e6`, Node 26.15.1, React 19.3.1, Next 16.5.0. Local
Modern Web Guidance 2026_11_09-5bcc021b (4dd9683), offline guides
`responsive-design`, `html` and `accessibility`. Check the homepage link,
first-screen product evidence, IP notice, tradeoff and a standalone eval.
Target viewports 320×720, 390×844 and 1280×720, no throttling. Chromium
startup was blocked in the sandbox and escalation failed.

Before editing, React server rendering and jsdom resolved the homepage
hero link to `/projects/elon-ai`. The article placed 433 text characters,
three badges, two actions and the notice before the image. It specified
1200×675 for a 1968×1081 PNG. No downloadable citation check.

### Candidate checks

- The same render now has 300 text characters before the preview. The image
  uses its intrinsic dimensions and sits beside the title and IP notice at
  shell widths of 52rem or more. Tailwind compiled the layout rules. No new
  dependencies or client components.
- The TUEL AI implementation statement comes from `src/data/facts.ts:243`,
  the public Journey entry in `src/data/journey.ts:39` and the TUEL AI
  experience entry in `public/assets/Omer_Akben_Resume.md:33`. These support
  implementation. They do not establish who selected the architecture or
  whether production uses the synthetic citation rules.
- `node --test public/elon-citations.mjs` passed 14 controls, including three
  supported combinations. A local React render followed the homepage hero
  href, resolved the download from the public directory, copied that file
  alone to an empty folder and ran the displayed command. Same 14 passes.
  Removing the section check, changing a calendar time and changing the
  answer day in separate scratch copies each produced a nonzero exit.
- TypeScript with incremental writes off and ESLint on both changed code
  files passed. In jsdom the brightness provider applied seven fixed modes
  and auto with a simulated dark preference. Minimum calculated contrast
  across the five tested foreground/background token pairs was 8.96 to 1.
  Axe reported no violations in the isolated DOM. Its color contrast rule
  was disabled for jsdom. Its main and H1 checks were incomplete, so direct
  assertions checked one of each in the harness.
- Browser layout, keyboard focus, image optimization, HTTP download,
  hydration and visual contrast remain unverified. No browser timings,
  byte comparison or active time measurement. No Next build or full test
  suite given the external font and shared dependency cache constraints.
  Next check the target viewports and download through a running local app.

### Independent review and browser follow-up

Claude Opus reviewed the exact draft and reran all 14 controls. The
original IP sentence was restored and the product moved above it on
phones. The opening omits the deployment metrics rather than implying
this fixture validates them. The first-person statement describes only
implementation; confirmation of who chose the architecture remains open.

In the local Chromium preview, the product and IP heading were in
view at 320×720, 390×844 and 1280×720 with no horizontal overflow.
The citation check was last. The file fetched from its local HTTP
download URL matched the tracked file byte for byte and all 14 tests
passed when run from that copy. Full keyboard and hosted CI testing
remain pending; the existing Next.js 16.5.0 install does not match the
16.5.2 package pin. No install or release.

## Status page dates · 2026-12-30

The same milestone on production commit `319dc8a` displayed Dec 13, 2026 in
UTC and Dec 12 in New York. Switching to the Engineers tab confirmed the
page was interactive. The New York browser also reported React error 418.
Both time-zone regression cases failed on the local build before the fix.

Milestones and lessons now share a `<time>` element with the original ISO
date and an explicit UTC formatter. This preserves the calendar day during
server rendering and hydration using the existing browser support range.
The five component tests passed under `TZ=America/New_York`, including the
new checks for October 1 and November 1 at month boundaries.

On the updated production build served locally, the UTC and New York browser
tests both passed after switching tabs. A separate keyboard check covered
all 11 visible dates in each of the eight brightness modes. Each label
matched its machine-readable date. Axe reported no WCAG 2.0 or 2.1 A or AA
violations in the milestones and lessons sections in those checks.
