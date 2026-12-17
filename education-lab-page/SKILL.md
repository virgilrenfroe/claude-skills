---
name: education-lab-page
description: "Use when building an interactive science or engineering lesson page (physics, optics, fluids, geometry, materials, machines, chemistry) around a 3D or canvas demo — one concept, a few labeled controls, guided camera, in-scene labels, a plain-language caption, and a \"what to notice\" prompt."
---
# Education lab page pattern

Studied: yomotsu/camera-controls (readme: install, update(delta), setLookAt, fitToBox, setBoundary, saveState/reset, smoothTime), protectwise/troika (troika-three-text README: Text, sync, anchorX, maxWidth, dispose), spite/THREE.MeshLine (README, recent breaking changes), three.js lil-gui usage in examples/webgl_tonemapping.html, pmndrs/leva (README — React-only), anvaka/fieldplay (README: editable field + URL state), google/model-viewer (packages/model-viewer/src/features/*.ts attribute list; environment.ts tone-mapping values).

Licenses: all MIT except model-viewer (Apache-2.0).

## Page anatomy (top to bottom on phones, side-by-side ≥ 1024 px)
1. **Title = the question** ("Why does a longer lever need less force?").
2. **Stage** — the demo canvas, 60–70 % of the viewport, with a poster image fallback.
3. **Controls** — 1 to 3, each with a plain label, units, and a sensible range. Never expose raw variable names.
4. **Caption** — 2–4 short sentences describing what is on screen right now; updates when controls change.
5. **What to notice** — one prompt that asks the learner to change one thing and predict the result.
6. **Steps / Next** — optional guided sequence (3–6 steps) with a Reset.

## Steps
1. Write the single concept and the one variable the learner changes before writing code. If there are two concepts, make two labs.
2. Build the stage from the closest three.js example; cap DPR at 2; size from the container with `ResizeObserver`.
3. Guided camera (instead of free OrbitControls):
   ```js
   import CameraControls from 'camera-controls';
   CameraControls.install({ THREE });
   const cc = new CameraControls(camera, renderer.domElement);
   cc.smoothTime = 0.4;
   // in loop: const moved = cc.update(clock.getDelta());
   await cc.setLookAt(4, 2, 6, 0, 0.5, 0, true);   // step 1 overview
   await cc.fitToBox(partMesh, true, { paddingTop: 0.2, paddingBottom: 0.2 }); // step 2 focus
   cc.setBoundary(new THREE.Box3(min, max));        // keep learners inside the set
   cc.saveState(); resetBtn.onclick = () => cc.reset(true);
   ```
4. Labels inside the scene (crisp at any zoom):
   ```js
   import { Text } from 'troika-three-text';
   const label = new Text(); label.text = 'fulcrum'; label.fontSize = 0.12; label.anchorX = 'center'; label.color = 0x111111;
   label.sync(); scene.add(label);   // label.dispose() on teardown
   ```
   Billboard labels toward the camera each frame (`label.quaternion.copy(camera.quaternion)`) and keep ≤ 5 visible at once.
5. Thick diagram lines (force arrows, rays, paths): three's `Line2` + `LineMaterial` or `MeshLine` (`new MeshLine(); line.setPoints(points)`; with `sizeAttenuation: false`, `lineWidth` is in pixels).
6. Controls: vanilla pages use `lil-gui` (bundled at `three/addons/libs/lil-gui.module.min.js`) or plain `<input type="range">` with `<output>`; React pages can use leva `useControls`. Use HTML inputs when accessibility matters most — keyboard and screen readers get them for free.
7. Caption text is generated from state (`"Effort arm is 2.0 m, so you push with 1/2 the load."`), not hard-coded, so it can't drift from the picture.
8. Shareable state: write control values to the URL query (`URLSearchParams`) like fieldplay; read them on load.
9. Single-object lesson (rotate a part, no simulation)? Skip three.js: `<model-viewer src="part.glb" alt="…" poster="part.webp" camera-controls environment-image="neutral" tone-mapping="neutral" shadow-intensity="1" loading="lazy">`.
10. Copy rules: short sentences, one idea each, define a term the first time, numbers with units.

## Checks before done
- [ ] One concept; ≤ 3 controls; each control has label, units, range.
- [ ] Caption changes when controls change and matches the picture.
- [ ] "What to notice" prompt present and answerable by using the controls.
- [ ] Reset returns camera and state to the start.
- [ ] Works by keyboard; text contrast ≥ 4.5:1; labels readable at 390 px.
- [ ] Reduced-motion: no auto-rotation or looping motion until Play.
- [ ] Poster fallback when WebGL is missing; screenshots at 1280 and 390 reviewed.
