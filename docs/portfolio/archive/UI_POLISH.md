# Interface polish · 2026-11-17

## Scope and design direction

Visitors are recruiters, collaborators, and people exploring Ally's work. Their primary task is opening Projects; the cabin remains the visual centerpiece. Resume, Contact, the text portfolio, and every existing directory destination remain available. The owner screenshots and project brief are the reference, with existing typed content as the source of truth. Implementation uses the existing React, TypeScript, Vite, and CSS stack, without additional dependencies or downloaded assets.

Use the installed anti-slop-design, deslop-ui, deslop-copy, frontend-design, and web-design-guidelines skills. React guidance applies to component edits; humanized-writing applies only to interface wording, never historical source copy.

## Review before implementation

| # | Priority | Location | Finding | Fix |
| --- | --- | --- | --- | --- |
| 1 | P1 | Mobile header and development editor launcher | Editor button overlaps name/navigation | Give editor launcher its own development-only slot; group identity and navigation |
| 2 | P1 | Mobile hint and camera toolbar | Hint and controls overlap; tiny text makes interaction harder | Separate control rows, 44px targets, readable labels |
| 3 | P2 | Global viewport and footer | Sunset gradient is exposed below the forest and conflicts with spruce UI | Solid spruce page and footer surfaces |
| 4 | P2 | Header, menu, camera controls, content panels | Numerous pill shapes, translucent panels, decorative glyphs | Token-based 8px corners, opaque surfaces, original consistent SVG controls |
| 5 | P2 | Directory | Large repeated tiles and settings compete with destinations | Compact destination rows; settings follow navigation |
| 6 | P2 | Projects | Artificial ordinal labels; full-width thumbnail overwhelms project information | Image/text rows on desktop; stack on mobile; eager-load first thumbnail |
| 7 | P3 | Footer and identity | 9–10px text and 15px-high link targets | 12px minimum utility text and 44px interactive targets |

Keep: authored cabin, camera limits, shared content, direct navigation, native dialogs, focus restoration, reduced motion, opt-in touch rotation, local media associations and credits. Initial browser audit at 1440/1280/390px found no JS errors or horizontal document overflow. It found 6 undersized interactive targets on each homepage viewport. Mesh and rendering work is outside this interface pass.

## Tokens and composition

- Spruce `#142a25`, pine `#263f35`, walnut `#6f4938`, brass `#c59a60`, parchment `#f0e5d2`, mist `#c5d1c9`.
- Georgia for identity/headings; existing local Nunito for body/controls. Utility/body/title/display sizes: 12/15/22/36px with readable line heights.
- Spacing: 4/8/12/16/24/32px. Controls at least 44px high. One 8px corner radius and one dialog/drawer shadow.
- Desktop: identity upper left, Projects/Resume/Contact upper right, cabin center, directory and camera controls along lower edges. Mobile: compact identity/navigation block, cabin center, separate instruction/control/menu rows, footer in document flow.
- Personality comes from the actual room. No new illustrations, statistics, testimonials, or effects.

## Scanner dispositions

Source award trophy characters and community figures are preserved historical content, not invented UI claims. Forest-floor gradients and contact-shadow variables named `blob` are purposeful 3D rendering, not decorative web-layout blobs. Editor warning/lock characters are existing development-only controls, outside the public UI scope. Older base selectors will be reviewed against effective computed styles; preserve portrait shaping where it serves the actual image.

## Original interface graphics register

Source: locally authored code, `src/components/StudioIcon.tsx`; creator: original implementation for this repository. License: project-owned code, no external asset license/version. Permitted use: this portfolio. Attribution: none required. Modifications: none. Destination: inline interface SVGs; no external graphics or fonts added.

## Validation

- `npm run build` passed, including strict TypeScript checking; `git diff --check` passed. Existing Vite native-loader and chunk-size notices remain.
- Visually inspected real Chrome captures at 1440, 1280, and 390px, plus touch-emulated 320 and 768px. No document or content-dialog horizontal overflow was found. Homepage undersized targets dropped from 6 to 0 at each required width; visible homepage corners now use 8px rather than multiple pill recipes. Decorative HTML gradients and blur filters were removed.
- Axe checks across 11 routes at desktop and mobile widths (22 page states) plus the open mobile directory reported no WCAG A/AA violations. These automated checks include text contrast; they do not constitute a full manual accessibility certification.
- Exercised menu Escape/focus restoration, lighter rendering toggle, project detail/history, Resume, panel dismissal, and Projects/Contact with model requests deliberately aborted. Touch-emulated menu navigation and explicit rotation opt-in passed at 320/768px.
- The scanner fell from 48 to 27 signals. All 14 remaining P1 signals were reviewed: 3 preserved source award strings, 8 source-backed community figure matches, and 3 development-editor warning/lock lines. The 13 P2 signals are 2 purposeful 3D shadow/texture matches and 11 development-editor transform-related code matches. No unreviewed public-interface P1 finding remains.
- Renderer counts stayed at 350 calls / 835,383 triangles on desktop and 350 calls / 461,235 triangles on mobile in sampled frames. This pass adds no dependencies, downloaded assets, or animation loops. These counts are a regression observation, not a sustained performance benchmark.
- Not verified: physical phone hardware, Safari/Firefox, sustained GPU performance, all external destinations or media playback, and a full end-to-end suite. This was local UI work; nothing was published.

## Evidence

Before/after captures and browser/axe/scanner data are in [evidence/ui-polish-2026-11-17](../evidence/ui-polish-2026-11-17). Compare [desktop before](../evidence/ui-polish-2026-11-17/before/home-1440.png) with [desktop after](../evidence/ui-polish-2026-11-17/after/home-1440.png), and [mobile before](../evidence/ui-polish-2026-11-17/before/home-390.png) with [mobile after](../evidence/ui-polish-2026-11-17/after/home-390.png). Project and directory captures are included at each required width.

The interface review also consulted the current [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md). Project-specific content preservation and cabin direction take precedence over generic design recipes.

## Interface wording changes

| Location | Before | After | Reason |
| --- | --- | --- | --- |
| Directory heading | Find your corner. | Portfolio directory | Names the destination list directly |
| Cabin hint | Follow a wooden sign… | Choose a wooden sign… | Makes the click/tap action clearer |

All portfolio facts, descriptions, awards, captions, credits, links, and typed source records are unchanged. Case-study content is intact. Generated list ordinals were removed because project ordering is not a numbered process.
