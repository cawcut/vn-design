# 3D scenes

For what `vn-native.md` ("3D") says is truly three-dimensional. Read VN's `get_guide` topic `3d-builds` before you write
the scene (`3d-builds-reference` for a camera-move or staging reference).

- Words stay VN texts over the scene; the slide, scale and fade of the whole layer stay VN keyframes and transitions.
- In the element list the way is `3d`, with why depth is needed. Tell the user the layer is one video to VN: a change
  inside it is a new render (`update_3d_build`, which keeps the item's place, time and keyframes). Tell them before a
  render that takes minutes.
- A call, or its job, that fails with `details.sourcePath` has rendered the video: do not render it again. Place that
  file with `add_overlay` or `add_clips` (for an update, `replace_media` on the same item).
- Write the `scriptPath` of the last call into `PROGRESS.md`: VN for Windows does not list it in `get_items`.
- Glass: `MeshPhysicalMaterial` with `transmission` refracts what is inside the scene, not the VN layers under a
  transparent overlay (there it renders as a flat milky shape). Put what must show through the glass in the scene, on a
  `background`.
- Path-traced light (caustics, light bouncing inside glass, soft global light), simulations, HDRI and depth of field are
  not possible: say so and point to Blender (`export_3d_build` saves the scene for it). Do not fake them: offer an
  approximation and make it only on the user's yes; without one, use a plain material.
