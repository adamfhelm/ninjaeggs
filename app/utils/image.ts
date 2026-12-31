const MAX_SIDE = 2048;
const MIN_SIDE = 256; // some models, such as FLUX, reject pictures with a shorter side than this

// Redraws a picture at a sensible size and returns it as a data URL. Redrawing also
// applies the photo's rotation and drops its metadata (such as location).
export async function readPicture(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const { naturalWidth: w, naturalHeight: h } = img;
    const scale = Math.max(Math.min(1, MAX_SIDE / Math.max(w, h)), MIN_SIDE / Math.min(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    // PNG keeps transparency; photos stay much smaller as JPEG.
    return /png|webp|gif|svg/.test(file.type) ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.92);
  } catch {
    throw new Error("Your browser can't open that file as a picture. Try a PNG or JPEG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
