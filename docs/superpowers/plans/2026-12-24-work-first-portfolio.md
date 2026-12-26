# Work-first portfolio Implementation Plan
> **For agentic workers:** Use superpowers:executing-plans. Check each step on the isolated branch.

**Goal:** Make shipped work the first visual and first clear destination on both pages.
**Architecture:** Retain the shared shell and existing case-study links; simplify the hero, reuse screenshot-first project cards and preserve filter semantics.
**Tech Stack:** Next.js, React, Tailwind, Playwright; no dependency change.
**Spec:** docs/superpowers/specs/2026-12-24-work-first-portfolio-design.md

- [x] Add a phone-width Playwright check for the hero image, selected projects and résumé; confirm it fails on the original.
- [x] Add a keyboard gallery check for image visibility and role filtering; confirm it fails on the original.
- [x] Change hero, page composition, card media and gallery filter presentation.
- [x] Rerun targeted checks and existing browser regressions. Check lint, types, unit, build and size.
- [ ] Review actual screenshots and provide a non-production handoff. Keep #231 separate.
