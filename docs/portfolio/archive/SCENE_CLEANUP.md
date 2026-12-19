# Scene cleanup · 2026-11-17

Removed the small floor-level About Me plaque shown in the owner's screenshot (`AboutBook` in the historical GLB). The cloned runtime scene detaches it before editor pivots and click targets are created; its interaction and editor registry entry are removed as well. Historical Blender/GLB sources and saved layout remain intact. About stays available through the portrait, fireplace, wooden directory sign, and Studio Menu.

Build/typecheck and `git diff --check` passed. Desktop and 390px mobile checks confirmed the plaque is absent and Studio Menu → About still opens the existing content. The former plaque position has no hover label. Visually inspected [evidence/plaque-removal](../evidence/plaque-removal). No deployment.

## Firebox-origin glow

The owner requested the warm glow project from inside the fireplace. Two oversized, depth-test-disabled planes were positioned outside the opening, producing the vertical streak beside the hearth. Replaced them with a smaller depth-tested bloom aligned from the actual `FireEmbers` bounds, behind the stone face. A narrower horizontal pool carries soft light onto the floor; the point light is now inside the flame bounds and parented to the fireplace pivot.

Fixed the glow animation's empty-array initialization check so subtle flicker applies correctly. Reduced motion keeps intensity and scale steady. Reuses the existing procedural glow texture; no assets or dependencies added, and no new shadow maps. Build/typecheck and diff whitespace checks passed. Browser checks verified light position inside the fire, movement with an edited fireplace, masonry depth occlusion, steady reduced-motion output, and normal flicker. Inspected close-up desktop and 390px mobile captures with no page errors. [Before/after evidence and measurements](../evidence/fireplace-glow). Saved layout was not changed.

## Portrait frame removal

Removed the runtime portrait frame, brass picture lamp, glow/shadow, editor entry, and associated hover/click target at the owner's request. The portrait image is no longer fetched by the scene. About navigation now frames the reading nook/fireplace; its portfolio content and photos remain available. The retired frame implementation and original media stay recoverable on disk.

Build/typecheck and whitespace checks passed. Visually inspected desktop wall close-up and mobile overview. Browser checks at 1440/390px confirmed no `AboutFrame` in the scene, no frame-photo request, and Studio Menu → Focus About Me still opens the existing About content with the reading-nook view. [Evidence](../evidence/portrait-removal). No deployment.

## Signpost navigation and overlay removal

Owner requested removing the footer, cabin title badge, top-right navigation, and Skills & Experience shelf selection. Removed those HTML overlays and all scene hit/hover mappings for the skills/experience furniture; the furniture itself stays. Existing Skills and Experience content remains in Studio Menu. Text portfolio and asset-credit links moved into that menu, preserving accessible HTML access and attribution.

The large wooden ALLY CHEN board now opens About, as does the HTML identity name. Lower boards run top-to-bottom: CONTACT, RESUME, PROJECTS, COMMUNITY. All five boards retain their real shared content actions; the new ResumeSign uses the existing printer/resume behavior. Studio Menu starts with Contact, Resume, Projects, Community in the same order. Updated graphics-failure messages to point to Studio Menu rather than the removed header actions.

Build/typecheck and diff checks passed. Browser tests clicked each actual board and verified its corresponding panel, checked the identity link, confirmed no Skills & Experience shelf hitbox, and verified Contact/Resume/Experience/Skills/About access with failed model requests. Axe reported no violations at 1440/1280/390px directory states; no horizontal overflow at 1280/390px. Visually inspected desktop and mobile captures. Evidence: [signpost-navigation](../evidence/signpost-navigation). Existing tests that assume the removed header or portrait frame require adapting before a full historical suite run; this pass used targeted browser checks. Saved room layout and content records are unchanged. No deployment.

## About opens directly from its sign

Removed the legacy Fireplace → About mapping and generated hitbox. The fireplace is now decorative for visitors. The large ALLY CHEN sign remains the scene's About target. Its shared interaction is marked `direct`, so it opens the existing `#about` page/panel immediately without a camera request. Studio Menu uses the same direct action even when “Focus room on selection” is enabled; its keyboard label is now “Open About Me.” The HTML identity link also remains a direct About route.

Build/typecheck and whitespace checks passed. Desktop sign-click and mobile menu tests confirmed the About heading and route appear while camera position, target, and current view remain identical. Fireplace hover/click produced no tooltip or panel, and no About hitbox remains under its pivot. Evidence: [about-direct](../evidence/about-direct). No deployment.

## Loft corner brightness

Owner requested reducing the bright bed/window corner. The affected surfaces use unlit materials with illumination already baked into their textures. Applied local linear brightness factors after material cloning: LoftBed 0.65, WindowWall 0.70, WindowLedge 0.72, LoftRails 0.85. Global exposure, light intensities, textures, layout, and all other material colors stay unchanged. Cloned-material correction avoids compounding on cached loader assets.

Build/typecheck and whitespace checks passed. Inspected matching before/after close-ups and mobile overview. Browser inspection confirmed the expected lowered material colors and unchanged desk tint; no page errors. Evidence: [loft-brightness](../evidence/loft-brightness). No new assets, dependencies, or rendering passes; no deployment.

## Experience entry — owner correction, 2026-11-19

Current Impact Studio experience title is Software Developer Intern. Removed the public role-context disclosure and historical-label explanation. The entry now links directly to https://impactstudio.oregonstate.edu/ via shared typed role links. Original wording/link remain in pinned reference snapshots. Responsibilities and dates are unchanged. Build passes; verified title, absence of context disclosure and exact link destination at 1440px and 390px.

## Current resume and leadership — 2026-11-19

Replaced the active shared resume URL with `files/allychen-resume2028-ctnx.pdf`, copied unchanged from the owner's Downloads file. SHA-256: `67e6b8c782ea1a596a153a1160036ce11855977b6e50fea00591e480ea49831d`. The profile's Resume link now reads the shared record, covering both interactive and generated text portfolio surfaces. Old asset and historical snapshots are retained without active UI links.

Added Project Lead & Web Developer / Design for America (January 2026 - Present) and Marketing Lead / BeaverHacks, Oregon State University (May 2025 - Present) to shared typed experience content. Dates and all six bullets transcribed from page 1, Experience & Leadership. Existing Impact Studio content retained. Heading is now Experience & leadership.

Validation: PDF rendered and visually inspected; source/destination hashes match; build and diff whitespace check pass. Chrome at 1440, 1280 and 390px shows all three roles; Resume and Contact PDF links target the new file and return HTTP 200; generated text portfolio exposes the same resume and additional roles. Evidence: `evidence/resume-update/`. No PDF content edited, no dependency added to the project, no deployment.

## Separate Skills and Experience popups — 2026-11-21

Skills now has its own panel type and content component, with Experience retaining the three-role timeline. Removed the combined title and internal tab navigation. Studio Menu, About links, section dropdown, direct `#skills` / `#experience` routes and document titles resolve to the appropriate independent panel. Existing content, Resume access and the shared typed profile remain intact.

Validation: build passes. Browser checks at 1440, 1280 and 390px confirm 40 skills with no timeline in Skills, and three roles with no skills grid in Experience. Both menu destinations work. Targeted Playwright covers independent routes, dropdown switching and history return. Evidence: `evidence/separate-panels/`.
