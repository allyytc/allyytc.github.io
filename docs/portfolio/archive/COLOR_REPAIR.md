# Furniture and floor color repair · 2026-11-17

Owner request: fill the unintended black patches shown on the wall clock, low social shelf, taller shelf, desktop, window bench, and floor. Preserve true clock hands, book edges, board joints, furniture, all content/media associations, saved layout, and the prior staircase repair.

## Asset register

Source: existing local `assets/blender/studio-phase7d.blend`, scene `PortfolioLoft7D`. Furniture models are retained Kenney Furniture Kit 2.0 derivatives, source https://kenney.nl/assets/furniture-kit, creator Kenney, CC0 1.0. Modification and commercial reuse allowed; attribution optional. Existing license files remain `assets/source/kenney-furniture-kit/License.txt` and `public/licenses/Kenney-CC0.txt`; provenance is recorded in [../PHASE4B_ASSETS.md](../PHASE4B_ASSETS.md). Floor planks, clock detail, and procedural wood refinements are original project work. No third-party assets are acquired.

Planned modifications: clean split/reversed surface normals where needed, preserve source palette UVs, bake only the six affected furniture/floor groups in isolation so old positions of movable objects cannot leave texture stains. Retain original procedural materials in an editable derivative; combine new baked colors into one dedicated atlas. Destinations: `assets/blender/furniture-color-repaired.blend`, `assets/optimized/color-repair/`, and new desktop/compact GLBs under `public/models/`. All prior scene files and exports remain recoverable.

## Investigation

The screenshots include baked shadows on the clock dial, desk and shelf boards, and bench upholstery. These dark colors are already embedded in the static room texture, so moving a keyboard, books or pillows leaves the old marks behind. The previous stair repair also established inconsistent imported surface normals. Floor joints and actual dark details must be distinguished from stains.

## Validation

- Build/typecheck passed, both repair scripts parse successfully, and `git diff --check` passed. Existing Vite notices remain.
- Inspected close-up before/after captures for the clock, both shelves, desktop, window bench, and floor, plus desktop and 390px mobile overviews. The clock dial is clean with its actual hands/ticks retained; shelf/desktop/bench stains are removed. Floor grain and narrow structural board joints remain.
- Furniture uses isolated diffuse bakes; the floor uses a color-only pass to avoid crushed self-occlusion, with a dark oak fill for near-black texels in its own UV tile. All six replacements share one new atlas: 2048px desktop and 1024px mobile. Source UVs remain available in the editable scene; web meshes use only the dedicated atlas UV set. glTF materials are explicitly unlit because lighting is already baked.
- Both GLB patch audits assert identical scene nodes, all unrelated meshes/materials, and the complete original binary prefix. Earlier stair, fireplace, navigation, and portrait/plaque removal work is retained. No saved layout or content records were modified.
- Browser checks reported no page errors. Clicked all five signpost boards and verified About, Contact, Resume, Projects, and Community panels. Skills content still opens from Studio Menu. At 1280/390px, both model variants loaded and no horizontal overflow was found.
- Sampled renderer peaks: 337 calls; 832,730 desktop triangles and 458,582 mobile triangles. These are local frame observations, not a sustained performance benchmark.
- Not verified: physical phone hardware, Safari/Firefox, sustained GPU behavior, or the full historical end-to-end suite. No publication or deployment.

Evidence: [clock before](../evidence/color-repair/before-wallClock.png) / [after](../evidence/color-repair/after-wallClock.png), [desk before](../evidence/color-repair/before-desk.png) / [after](../evidence/color-repair/after-desk.png), [bench before](../evidence/color-repair/before-windowBench.png) / [after](../evidence/color-repair/after-windowBench.png), and remaining shelf/floor/mobile images plus JSON audits in [evidence/color-repair](../evidence/color-repair).

Final artifacts: `assets/blender/furniture-color-repaired.blend`, `assets/optimized/color-repair/clean-furniture.png`, and `public/models/loft-studio-colors-repaired.glb` / `loft-studio-colors-repaired-compact.glb`.
