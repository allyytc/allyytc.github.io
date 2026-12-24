# Phase 3 acquired assets

## Owner-supplied resume — 2026-10-27

- Supplied path: `/Users/ally/Downloads/allychen-resume2028.pdf`; creator/content owner: Ally Chen, provided explicitly to finish this portfolio integration. This is owner-provided content, not a CC0 asset or a grant for unrelated reuse.
- Destination: `public/files/allychen-resume2028.pdf`; served through the shared `src/content/resume.ts` record for printer, direct Resume, and Quick View.
- One-page, unencrypted, tagged Letter PDF; rendered and inspected read-only. No content, metadata, links or formatting edited. Exact source/copy hash is recorded in `evidence/artifact-manifest.json`.
- This resolves the Phase 3 resume-file blocker. The original live repository's historical missing PDF reference is unchanged.

Acquisition date: 2026-10-27. All sources stay in this repository. This register supersedes the audit's historical “not downloaded” statuses only for the files listed here.

## Kenney Furniture Kit 2.0

- Creator: Kenney; source https://kenney.nl/assets/furniture-kit.
- Exact archive: https://kenney.nl/media/pages/assets/furniture-kit/440e0608a4-1677580847/kenney_furniture-kit.zip.
- License: CC0 1.0, personal/commercial use and modification; attribution optional. Retain archive `License.txt` locally and in web credits.
- Selected archive prefix: `Models/GLTF format/`.
- Files: `desk.glb`, `chairDesk.glb`, `computerScreen.glb`, `computerKeyboard.glb`, `computerMouse.glb`, `plantSmall2.glb`, `pottedPlant.glb`, `lampRoundTable.glb`, `books.glb`, `sideTableDrawers.glb`.
- Destination: `assets/source/kenney-furniture-kit/`. Exact hashes recorded after acquisition in `acquisition.json`.
- Planned modifications: scale/proportions, sage/cream/wood materials, bevels and normals, replace personal screen with original approved lettering, assemble detailed desk vignette. Exports: `public/models/desk-studio.glb`, editable `assets/blender/desk-studio.blend`.

## Original Blender adaptations

The rounded wooden PROJECTS sign, its inset face/bronze loops, and the printer/scanner/paper are original Blender geometry for this project. The pointed Survival sign was not selected for the art direction; the audited Poly Pizza printer page could not be downloaded through the available HTTP path (403). No uncertain repository model was substituted. Existing chair base/support geometry was retained while the coarse seat/back were replaced with rounded upholstered parts, piping, armrests and caster details. The reused desk gained an inset drawer pedestal, pulls, keycaps and a small role plaque. No bunny was acquired or added.

The original wood-grain PNG, screen lettering, sign lettering, rug details and printer markings are original project work. `scripts/build_desk.py` reproduces these adaptations in Blender. The 768² wood image and font are packed in the editable `.blend`; the GLB embeds its texture.

## Fonts

Acquired Nunito: Google Fonts / Nunito Project Authors, SIL OFL 1.1, source `https://github.com/google/fonts/tree/main/ofl/nunito`. `OFL.txt` is retained with source and in `public/licenses/`. Exact binary URL and hashes are in `assets/source/nunito/acquisition.json`. A weight-800 static instance was produced using fontTools for readable Blender lettering; the variable original serves the web UI. No font is sold alone or relicensed. Font geometry and owner-approved text are original scene output, not copied portfolio branding.

## Code dependencies

No personal portfolio source module or shader was copied verbatim. Questopia's architecture informed the component boundaries, while the implementations reuse installed R3F/Drei/CameraControls/Three APIs. Runtime license notices are retained in `public/licenses/THIRD_PARTY_NOTICES.txt` and neighboring upstream license files. `stats-gl` is an unused optional Drei export dependency, not an imported prototype feature; its package declares MIT but its upstream repository/package has no root license text. No Stats source or assets were vendored into project code. Mediapipe/Draco optional package notices are included; neither service/model assets nor compression decoder downloads are used by this scene.

## Phase 4A adaptation addendum — 2026-10-27

No additional external assets acquired. All Kenney and Nunito source/license/attribution records above still apply. Original project modifications add curved leaf inserts/stems, raised sign framing/pegs, joinery/edge banding, printer vents/guides/feet, monitor vents/status detail, and fully black chair finishes. These are editable in `assets/blender/studio-phase4a.blend` alongside the retained original scene. No models or shaders were copied from the audited personal portfolios.

Original baked texture: `assets/blender/textures/studio4a-static-baked.png` (2048²), derived from licensed furniture plus project-authored geometry/materials, not a newly downloaded texture. Web export remains `public/models/desk-studio.glb`. The separate clay architectural study is labelled temporary and is not part of that export. See `PHASE4A_REPORT.md` for evidence and limits. No bunny, paid pack, or unverified artwork was added.

## Owner replacement: resume, 2026-12-23 (current)

- Source: `/Users/ally/Downloads/allychen_resume2028.pdf` (no external URL); creator/content owner: Ally Chen, who asked for it to replace the resume on the site. No unrelated reuse permission inferred.
- Destination: `public/files/allychen-resume2028.pdf`, unchanged bytes, under the name the site already used so every link and download follows it. The PDF it replaces (described in the next section) is in git history at commit `f243256`; `source` notes in `src/content/profile.ts` dated `owner-supplied-2026-11-19` refer to that earlier PDF.
- Preview: `public/files/allychen-resume2028-preview.png`, page 1 at 170 dpi (1445 × 1870, greyscale PNG). Regenerate it whenever the PDF changes.

## Owner replacement — 2026-11-19 (replaced 2026-12-23)

- Source: `/Users/ally/Downloads/allychen-resume2028-ctnx.pdf` (no external URL); creator/content owner: Ally Chen. Owner supplied and explicitly authorized portfolio use; no public third-party license/version or additional attribution requirement. No unrelated reuse permission inferred.
- Destination: `public/files/allychen-resume2028.pdf` (originally `allychen-resume2028-ctnx.pdf`, unchanged bytes). Edited 2026-12-19 at the owner’s request: renamed from `allychen-resume2028-ctnx.pdf` to `allychen-resume2028.pdf` (replacing the earlier October PDF of that name, still in git history at commit bc7b858), PDF title metadata set to `allychen-resume2028`, and the Design for America title line changed from “Project Lead & Web Developer” to “Project Manager & Frontend Developer” using the file’s embedded Times New Roman Bold (standard Times Bold for the “F”, which the subset lacked). Nothing else changed; a page pixel diff touched only that line and all links are intact. Preview image `public/files/allychen-resume2028-preview.png` is page 1 of that PDF rendered at 170 dpi (64-colour PNG) for the Resume page; regenerate it whenever the PDF changes. Original: Shared resume record updates every active download. Previous PDF remains recoverable at its original local asset path and is no longer linked by current UI.
- Resume page 1, Experience & Leadership supplies two additional typed roles (Design for America and BeaverHacks), exact dates and bullet text. Existing Impact Studio responsibilities are retained. Historical source snapshots stay intact.

## Painted world — December 2026 (branch `scroll-intro`)

- **Original work, no outside source:** every texture in `public/painted/` (painted by `scripts/painted/paint.mjs` from the palette in `src/theme/palette.json`); the page backgrounds in `public/painted/plates/` (photographs of this site's own 3D world, taken by `scripts/painted/plates.mjs`); the landscape in `src/world/`; the cottage, burrow and room details in `src/cottage/`; the bunny (`scripts/build_bunny.py`, own geometry and rig, exported to `public/models/`). No third-party model, brush or photograph is used in any of them. The owner's five mood pictures were used for palette and feeling only; they stay in the ignored `tmp/` folder and nothing was copied from them.
- **Fonts**, SIL Open Font License 1.1, downloaded from `https://github.com/google/fonts` (`ofl/cormorant`, `ofl/alegreyasans`, `ofl/monsieurladoulaise`): Cormorant (Christian Thalmann / Catharsis Fonts), Alegreya Sans (Juan Pablo del Peral / Huerta Tipográfica), Monsieur La Doulaise (Alejandro Paul / Sudtipos). Use: web text and lettering painted on the 3D signs. Modification: subset and converted to WOFF2. Destination: `public/fonts/`; licence texts are kept with them or in `public/licenses/`.
- Nunito is no longer used by any page. Its file stays in `public/fonts/` as an original asset.

## Phase 2: storybook popups and the illustrated Ally — December 2026

- **Original work, no outside source:** `public/painted/ally/` (character drawn by `scripts/avatar/ally.mjs`) and `public/painted/storybook/` (parchment, frames, vines, plants, icons, drawn by `scripts/painted/storybook.mjs`), both with the ink kit in `scripts/avatar/ink.mjs`. The owner's mood pictures (avatar and game-menu folders, other artists' work) were used for feeling and layout only: outfit, satchel, rabbit, pose and every icon are new. The character follows the owner's own photos for hair (long, dark, wavy, lighter strands at the front).

## Phase 2: rooms, map, seed folk and journal, December 2026

- **Original work, no outside source:** `public/rooms/` (entry hall, Study and seed folk, modelled and baked by `scripts/rooms/*.py`; the monitor picture and door glimpses by `scripts/rooms/pictures.mjs`, from the site's own project covers and renders), `public/painted/map/` (`scripts/painted/house-map.mjs`), `public/painted/book/` (the house book, `scripts/rooms/journal.py`) and `public/painted/journal/` (`scripts/rooms/journal.py`). All textures are procedural or come from this site's own painted plates. The owner's mood pictures were used for feeling only. No CC0 model or texture was needed.
- **Architects Daughter**, SIL Open Font License 1.1, by Kimberly Geswein, from `https://github.com/google/fonts` (`ofl/architectsdaughter`). Use: handwriting on the house map and in the sticker journal. Unmodified. Destination `public/fonts/ArchitectsDaughter.ttf`; licence `public/licenses/ArchitectsDaughter-OFL.txt`. No attribution required on the page.
- **Cormorant** (already listed above): the full TTF is kept in `assets/blender/fonts/` (not in git) to letter the door plaques in Blender.

## Ally's avatar drawing (2026-12-22)

- **Source:** `CHOSEN.webp` (long-haired drawing in the taupe coat, holding a laptop; it replaced the hoodie drawing the same day), supplied by the owner, who states it is original work that may be published. Owner-supplied original artwork.
- **Permitted use:** this site. No attribution required.
- **Change made:** none to the drawing. The file arrived already transparent; `scripts/avatar/crop.mjs` only trims the empty space around it (crop boxes measured again on this picture) and saves the full figure, a head-to-waist crop and a head crop.
- **Destination:** `public/painted/ally/avatar.webp`, `avatar-bust.webp` and `avatar-face.webp`, used by `src/components/Avatar.tsx` (About popup and the map's "You are here" marker).

## Phase 3: living room, puffs and cottage, December 2026

- **Poly Haven textures**, CC0 1.0 (public domain; any use, no attribution required), by Poly Haven's artists as credited on each page: [`beige_wall_001`](https://polyhaven.com/a/beige_wall_001), [`clay_plaster`](https://polyhaven.com/a/clay_plaster), [`curly_teddy_natural`](https://polyhaven.com/a/curly_teddy_natural), [`hessian_230`](https://polyhaven.com/a/hessian_230), [`knitted_fleece`](https://polyhaven.com/a/knitted_fleece), [`oak_veneer_01`](https://polyhaven.com/a/oak_veneer_01), [`plastered_wall_04`](https://polyhaven.com/a/plastered_wall_04), [`rough_linen`](https://polyhaven.com/a/rough_linen), [`rough_wood`](https://polyhaven.com/a/rough_wood), [`sandstone_cracks`](https://polyhaven.com/a/sandstone_cracks), [`velour_velvet`](https://polyhaven.com/a/velour_velvet), [`walnut_veneer`](https://polyhaven.com/a/walnut_veneer). Used at 1K inside Blender only, recoloured and blended, then baked into the room's own pictures. None is served as a file by the site.
- The Study (`public/rooms/study*`) and upper hall (`living-upstairs*`), rebuilt 2026-12-22, are original models that use the same CC0 textures and `pachira_aquatica_01`; nothing new was downloaded for them. The marks on the two glazed blocks (`study-github*`, `study-linkedin*`) are modelled from the outlines already in `assets/source/fontawesome/` (GitHub and LinkedIn-in, Font Awesome Free 6.7.2, CC BY 4.0, credited in `public/licenses/THIRD_PARTY_NOTICES.txt`); shapes unchanged, given depth and glaze colours, used only to link to Ally's own profiles. GitHub and LinkedIn are trademarks of their owners. `public/painted/through-study.webp` is a render of the finished Study, shown in its doorway while the room loads.
- **Poly Haven plant models**, CC0 1.0, same terms: [`calathea_orbifolia_01`](https://polyhaven.com/a/calathea_orbifolia_01), [`fern_02`](https://polyhaven.com/a/fern_02), [`flower_empodium`](https://polyhaven.com/a/flower_empodium), [`pachira_aquatica_01`](https://polyhaven.com/a/pachira_aquatica_01), [`planter_pot_clay`](https://polyhaven.com/a/planter_pot_clay), [`potted_plant_01`](https://polyhaven.com/a/potted_plant_01), [`potted_plant_02`](https://polyhaven.com/a/potted_plant_02). Thinned, recoloured, scaled and baked into `public/rooms/living.glb` and its pictures.
- Both sets are fetched by `scripts/rooms/fetch-cc0.py` into `assets/blender/cc0/` (not in git).
- **Original work, no outside source:** all other shapes in the living room (`scripts/rooms/living.py`, `soft.py`, `surfaces.py`), the rug, cushion stripe and nature prints (`scripts/rooms/decor.mjs`), the cottage stonework and burrow (`src/cottage/exterior.ts`) and `public/painted/through.webp`, a render of the finished room that shows behind the cottage windows. The framed landscapes are this site's own painted plates (`public/painted/plates/`).
- **Removed from the site, kept in git history (2026-12-22):** the entry hall (`public/rooms/hall*`, `beyond-*`), the seed folk (`sprites.glb`) and the earlier drawn Ally (`public/painted/ally/standing`, `sitting`, `face-0`), all this project's own work and all replaced. Their scripts stay in `scripts/`.
- **Not used as decoration (owner decision, 2026-12-22):** Ally's design graphics (flyers, stickers, tote art). They stay in the Design gallery, sticker book and event pages. One of Ally's own photos stands in a small frame: the headshot on the lamp table (opens About).

## Phase 4: awards, rooms, dustlings and map, December 2026

- **Original work, no outside source:** the library, community room and art room (`scripts/rooms/{sitting,community,art}.py`), the awards on the mantel (`living.py`), the dustlings and everything they carry (`src/dustlings/`, made in code, no image files), Doodle's small floor drawings (`src/dustlings/sketches.ts`), and the drawn floors of the house map (`scripts/rooms/floors.py`, `ink.py`, renders of this project's own rooms). The rooms reuse the CC0 Poly Haven textures and plants listed above; nothing new was downloaded.
- The owner's dustling sketches were used for style only and are not in the repository.
- The photographs on the community pinboard are the ones already used on the event pages, unaltered.
- **Own renders of the site itself (2026-12-22):** `public/painted/doorstep.webp` (living room from the front step), `through-library.webp` (library from its arch), `through.webp` (living room behind the cottage windows, retaken with the trophies) and `opening-wide.webp` / `opening-tall.webp` (the first moment outdoors). Nothing was downloaded for section 0c, "Nothing should look plastic"; its grain, relief and shine are made in this project's own scripts and shaders.
- **Removed from the site, kept in git history (2026-12-22):** the flat drawn dustlings (`public/dustlings/cast.webp`, `scripts/dustlings/`) and the first map drawing (`plan-wide.webp`, `plan-tall.webp`), all this project's own work and replaced.
- **Fonts taken off the site (2026-12-22, owner request):** Architects Daughter and Monsieur La Doulaise, with their OFL licences, are now in `assets/source/fonts/`. The site uses Alegreya Sans and Cormorant only.
- **Popup decoration taken off the site (2026-12-22, owner request):** parchment, frames, vines, sprigs and plants (this project's own drawings) are now in `assets/source/storybook/`. The icons stay in `public/painted/storybook/icons/`.
- **Smaller copies (2026-12-22):** `public/media/heads/{projects,leadership,about}.webp` are resized copies (the first two 1440 px wide since 2026-12-23) of `combocraft-event/DSC01845.JPG`, `DSC00612.JPG` and `headshot.jpg`, for the tops of pages. Originals unchanged.
