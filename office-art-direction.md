# Playable HQ art direction

Generated with the built-in image_gen tool, using the existing `dist/assets/office.webp` only as a visual reference. The original image is preserved.

Selected environment: `dist/assets/office-interior-v2.webp` (1555 × 1011). A lossless source copy is retained as `dist/assets/office-interior-v2.png`.

Final generation brief: a premium cinematic high-oblique cutaway Miami waterfront office at golden hour, realistic walnut, chrome, cognac leather and travertine materials, turquoise bay and skyline through the upper windows, pink neon sunset symbol, exactly three workstations across the upper floor, separate lower-left PM desk, right-side sofa and coffee table, and broad unobstructed lower-central walking space. No people, text, logos, HUD or interface graphics. Preserve the original game’s warm tropical palette and atmosphere; replace the flat vector presentation with rich environmental detail.

The environment’s image coordinates use approximately the same 1000 × 650 logical world as the original office scene. Actual generated furniture footprints should govern collision and character placement.

## Upgrade prop sheet

Generated with built-in image_gen using `office-interior-v2.webp` as the rendering/material reference. Assets: `dist/assets/office-props-v2.webp` and source `office-props-v2.png` (1774 × 887, true alpha). WebP encoded at quality 92 with alpha quality 100.

Final generation brief: exactly three isolated full furniture props in a horizontal transparent strip: lush tropical monstera/palm in a pale travertine planter; brass standing floor lamp with cream linen shade; walnut collaboration table with polished chrome legs, laptop and small coral/mint notes. Match the office’s approximately 65-degree elevated camera, realistic photographic painterly materials and golden sunlight. Full silhouettes, equal columns, common baseline, transparent padding, no room, floor plane, text, logos or watermark.

The generated table slightly crosses its mathematical third-column boundary. Crop/render it from approximately x1145 to1774 to preserve the left edge. Plant occupies approximately x55..577 and lamp x750..1015; common contact baseline is approximately y805.

## Character artwork

Built-in image_gen, using `dist/assets/portraits.webp` as the identity and finish reference. Final assets: `dist/assets/office-cast-v2.webp` and the transparent PNG source `dist/assets/office-cast-v2.png`.

Final generation prompt: a transparent production sprite sheet with four separated full-body adults in a single row. Preserve the existing portrait identities: Daniel (top middle, black hair, rectangular glasses, black T-shirt and dark jeans), Camila (middle left, dark curls, headset, black top and teal trousers), Vanessa (top right, long brown hair, gold hoops, purple blazer and dark trousers), and the player (bottom left, dark wavy hair, stubble, teal tropical shirt and beige chinos). Equal adult scale, natural seven-and-a-half-head proportions, relaxed three-quarter standing poses, entire figures visible including shoes. Match the detailed painterly realism of the existing GTA6-inspired Miami artwork: sculpted faces, textured fabric, warm skin highlights, teal shadows and coral rim light. Actual transparent background. No environment, typography, logos, pixel art, chibi, flat vectors or low-poly forms.

## Integration

The final environment, cast and upgrade prop WebP files are included through CSS and embedded by `build.py` in the standalone HTML. Original portraits, original office art, story, AI, speech, evidence, scoring and reviews remain in place. Character portraits in the Team inspector use the original portrait sheet. The floor renderer uses full-body sprites with contact shadows, perspective-matched props, and character depth ordering during movement.
