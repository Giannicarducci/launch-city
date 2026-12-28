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

## Living-office animation sheets

Generated with the built-in image_gen tool using the original portrait sheet and the approved full-body cast as references. Final game assets are `dist/assets/office-life-daniel.webp`, `office-life-camila.webp`, `office-life-vanessa.webp` and `office-life-player.webp`. Transparent PNG sources are retained beside each WebP.

Generation brief for each character: a production sprite sheet with exactly four columns and two rows of isolated full-body adult figures. The top row contains consecutive walking-cycle poses (left-foot contact, passing, right-foot contact, opposite passing). The bottom row contains two seated typing poses, standing with coffee, and checking a phone. Preserve the existing face, adult proportions, hairstyle, accessories and clothing. Match the premium realistic GTA6-inspired Miami illustration: detailed skin/fabric, warm highlights and teal shadows. Keep a consistent camera, scale and baseline, transparent margins, and actual alpha; no furniture, environment, labels or grid lines. Daniel retains his black shirt and glasses; Camila her curls, headset and teal trousers; Vanessa her purple blazer; the player his teal tropical shirt and beige chinos.

Routine positions and pose selection animate inside the existing SVG world. The ambient runtime is separate from career state. Walking uses obstacle-aware paths and yields around other people; work, lounge visits, phone checks and paired chats remain visual routines. Explicit work blocks and breaks retain their existing game-clock and resource effects.

## City destination environments

Generated with the built-in image_gen tool using the existing office and Mirage artwork as style references. Game-ready assets: `dist/assets/city-support.webp` and `dist/assets/city-mirage.webp`; matching PNG sources remain beside them.

Support prompt: a wide realistic GTA6-inspired Miami customer support operations room in a converted brick-and-timber Pier 8 warehouse. Include headset workstations, abstract teal/coral queues without readable numbers, acoustic listening booth, pinboard and flow whiteboard, walnut/steel/travertine materials, industrial arched windows overlooking a turquoise canal, warm Florida sun and coral accent lighting. Eye-level entrance camera; distinct from the luxury HQ; no people, text, HUD or logos.

Mirage prompt: a wide realistic Miami beachfront rooftop venue entrance preparing for Friday, matching the original Mirage art. Include Art Deco cream architecture, turquoise tiled reception counter, tablet check-in scanner, guest-list clipboard, coral velvet rope queue, open-air bar and ocean/skyline views, palms, bougainvillea, brass and terrazzo. Warm afternoon light, subtle pink neon sunset icon, cinematic illustrated realism, quiet space for activity panels. No people, readable text, HUD or logos. Original Friday artwork is preserved.
