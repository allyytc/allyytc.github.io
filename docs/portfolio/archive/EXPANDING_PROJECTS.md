# Expanding project cards

Owner reference, 2026-11-17: the Markdown label names FolioFlow, while its actual link targets [Audience Expand Cards](https://framer.com/m/AudienceExpandCards-5sHAya.js@5s6Ayn14lfsBhKQoYBmS). Both module references were inspected; implementation follows the actual linked component's expanding-card structure.

Original local React implementation in `src/components/ExpandingProjects.tsx`: three cards per desktop row, one expanded preview per row, stacked mobile previews, explicit selection buttons, separate case-study actions, accessible expanded state and reduced-motion support. Uses existing spruce/cream/wood tones and existing project screenshots and records. Category filters, featured Unwrap entry, case-study content and media associations remain intact. Expansion state survives the detail/back flow and category changes.

No Framer dependency, remote component execution, template copy, sample photography or downloaded assets were added. The reference's source/license was not supplied as a reusable asset license; only its interaction/layout structure informed independently authored local code. Existing media provenance remains unchanged.

Verification: `npm run build`; deslop scanner on the new component (zero findings); real Chrome at 1440, 1280 and 390px, screenshot inspection, no horizontal overflow or JS errors. Keyboard selection, case-study opening, focus restoration on return and all-project discovery (10 records) pass at each width. Evidence: `evidence/expanding-projects/`. Local development only; no deployment or external-link availability audit.

## Owner grouping update — 2026-11-17

Discovery now uses Website (Impact Studio and CDDC), Hackathon (four existing hackathon records) and Misc. (four remaining records, including Unwrap). One expanding row per group; each stacks on mobile. Matching category filters replace the old progress-based discovery filters, while historical source categories remain intact. All projects is the initial view. Checked group membership, filters and absence of overflow at 1440, 1280 and 390px; no browser errors. Evidence: `evidence/project-groups/`.

Owner correction: Unwrap is a hackathon project. Its current typed case-study category is now `hackathons`, so all shared discovery surfaces classify it consistently. Historical snapshots remain unchanged. Hackathon now contains five projects; Misc. contains three.

## Whole-card switching

Owner request: switch previews on hover and make the entire card selectable. Mouse pointer entry now selects the card; touch does not trigger hover selection. The existing native expansion button has a stretched hit area across the card, preserving keyboard activation and expanded-state semantics. Keyboard focus also selects its preview. The separate View action sits above that hit area and opens the case study. Existing 180ms width transitions and reduced-motion handling remain.

Validation: `tests/project-cards.spec.ts` passes both desktop hover/keyboard/detail navigation and mobile top-of-card tap tests. Build passes. Inspected hover captures at 1440, 1280 and 390px in `evidence/project-groups/hover-*.png`.
