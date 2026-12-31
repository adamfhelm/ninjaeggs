// Turns a photo into a face for the ninja egg. The model repaints a sheet of the egg's own
// eight face frames, so what comes back already lines up with app/components/NinjaEgg.vue
// (see FRAMES there for the layout). The sheet is grey on purpose: with a skin color of its
// own, the results drift toward it.
import type { Usage } from "./usage";

const PROMPT = `Image 1 is a sprite sheet for a cartoon game mascot: 8 frames in a grid of 2 columns by 4 rows, divided by thin dark lines. Every frame is a tight crop of the same face, seen through the opening of a ninja hood. Image 2 is a photo of a person. If it shows several people, use the most prominent one.

Repaint image 1 as a warm, characterful cartoon caricature of the person in image 2. Their friends must recognize them instantly. First pick out the 3 or 4 things that make this person distinctive, then make those bold and slightly exaggerated in every frame.

Take from the photo:
- facial hair: exact shape, length, fullness and colors, including any mix of colors. A beard fills the lower part of the frame, around the mouth and down to the bottom edge
- hair: real color, texture and length. It shows along the top edge, and long hair also hangs down the left and right sides of every frame
- eyewear: same frame shape and color, at a bold size. If they are sunglasses, keep the frames and give the lenses only a light transparent tint of the same color, so both eyes stay clearly visible
- skin color, neither lighter nor darker than in the photo, with its natural flush
- eyebrows, eye color, nose shape, and freckles if clearly visible
- their apparent age, including a few clean, friendly lines on the forehead or around the eyes if they have them

Leave out hats, because the ninja hood replaces them. The grey skin, eyes and nose in image 1 are blank placeholders, like an unpainted doll: none of that grey may be left anywhere.

Keep from image 1, exactly:
- the 2 by 4 grid, the dividing lines, and the proportions of the whole image
- the position of the eyes, nose and mouth in every frame, and big expressive cartoon eyes
- the expression in every frame, in the same order: happy smile, thinking, determined smirk, disappointed with a blue sweat drop, surprised with a small round mouth, laughing with closed eyes, eyes shut with a smile, winking with an open smile. Ignore the expression in the photo
- the style: clean dark outlines, soft shading, polished mobile game character

Skin, hair and beard fill each frame completely, edge to edge. The person's features and colors must be identical in every frame. Don't draw a head outline, ears, a neck, a hood, a hat, clothing, a background or any text.`;

export async function drawNinjaFace(photo: string): Promise<{ image: string; usage: Usage }> {
  const sheet = await useStorage("assets:server").getItemRaw("ninja-face-sheet.png");
  if (!sheet) throw new Error("server/assets/ninja-face-sheet.png is missing.");
  return editImage(PROMPT, [`data:image/png;base64,${Buffer.from(sheet as Uint8Array).toString("base64")}`, photo]);
}
