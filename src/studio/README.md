# Cabin studio

`Studio.tsx` composes the Blender-authored interior, cabin world and spruce trees with scene interactions and the development editor. Active model filenames and application entry points are listed in the [current-state handoff](../../docs/portfolio/CURRENT_STATE.md).

`sceneConfig.ts` and `modelLoader.ts` select model exports and local Draco decoding. `StudioCamera.tsx` and `cameraViews.ts` implement bounded visitor navigation and named focus views. `interactions.ts` connects room targets to shared HTML content. `layout/registry.ts`, `layout/apply.ts` and `layout/layout.json` define editable pieces and saved offsets.

Use the [cabin editor guide](../../docs/portfolio/CABIN_EDITOR_GUIDE.md) for layout changes, [camera limits](../../docs/portfolio/CAMERA_LIMITS.md) for visitor framing and [Blender pipeline](../../docs/portfolio/BLENDER_PIPELINE.md) for export background. The pipeline includes historical recipes: consult the relevant asset/repair records before regenerating current exports. Preserve editable sources and keep HTML content accessible when WebGL is unavailable.
