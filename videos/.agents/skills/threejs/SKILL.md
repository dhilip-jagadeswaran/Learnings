---
name: threejs
description: Builds and animates 3D scenes with three.js, on WebGL or with WebGPU and TSL - scene setup, geometry, materials, textures, lighting, shadows, animation, shaders, post-processing, labels. Use for any three.js work, 3D scene, glTF model, particle or shader effect in a web page or a rendered video.
---

# three.js

Read `references/threejs-fundamentals.md` first, then only the files the scene needs.

| Need | Read |
| --- | --- |
| Scene, camera, renderer, animation loop, transforms, cleanup. **Read first.** | `references/threejs-fundamentals.md` |
| Built-in shapes, 3D text, custom vertices, instancing, points and lines | `references/threejs-geometry.md` |
| Choosing and tuning materials | `references/threejs-materials.md` |
| Images, UVs, HDR, KTX2, render targets | `references/threejs-textures.md` |
| Lights, shadows, environment lighting | `references/threejs-lighting.md` |
| Keyframes, skeletons, morph targets, clip blending | `references/threejs-animation.md` |
| GLSL and TSL shaders, custom effects | `references/threejs-shaders.md` |
| Bloom, depth of field, colour grading, screen effects | `references/threejs-postprocessing.md` |
| HTML labels, tooltips, text attached to 3D objects | `references/threejs-labels.md` |

Files in this skill may name each other by their old skill names (for example `threejs-geometry`). Those names mean the files listed above; there is no separate skill to load.

Some files also mention topics that are not included here (`threejs-loaders`, `threejs-interaction`, `threejs-performance`, `threejs-physics` and similar). Use the official three.js docs for those.
