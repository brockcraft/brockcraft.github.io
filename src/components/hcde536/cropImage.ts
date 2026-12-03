// Crops an image to 16:9 in the browser and encodes it at 1600 x 900.
// WebP where the browser can encode it (Chrome, Firefox, Edge); JPEG elsewhere (Safari).

export const OUT_W = 1600;
export const OUT_H = 900;

export interface Crop {
  /** Zoom factor, 1 = the image just covers the frame. */
  zoom: number;
  /** Center of the frame in image coordinates, 0..1. */
  cx: number;
  cy: number;
}

export function coverRect(imgW: number, imgH: number, crop: Crop) {
  // Size of the source rectangle that maps to the 16:9 frame.
  const frameRatio = OUT_W / OUT_H;
  let sw: number, sh: number;
  if (imgW / imgH > frameRatio) {
    sh = imgH;
    sw = imgH * frameRatio;
  } else {
    sw = imgW;
    sh = imgW / frameRatio;
  }
  sw /= crop.zoom;
  sh /= crop.zoom;
  let sx = crop.cx * imgW - sw / 2;
  let sy = crop.cy * imgH - sh / 2;
  sx = Math.max(0, Math.min(imgW - sw, sx));
  sy = Math.max(0, Math.min(imgH - sh, sy));
  return { sx, sy, sw, sh };
}

/** Keeps the crop center inside the image for the current zoom. */
export function clampCrop(imgW: number, imgH: number, crop: Crop): Crop {
  const { sx, sy, sw, sh } = coverRect(imgW, imgH, crop);
  return { zoom: crop.zoom, cx: (sx + sw / 2) / imgW, cy: (sy + sh / 2) / imgH };
}

export async function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("This file could not be opened as an image. Try a JPEG or PNG.");
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function renderCrop(img: HTMLImageElement, crop: Crop): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the photo.");
  ctx.imageSmoothingQuality = "high";
  const { sx, sy, sw, sh } = coverRect(img.naturalWidth, img.naturalHeight, crop);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H);

  const webp = await toBlob(canvas, "image/webp", 0.82);
  if (webp && webp.type === "image/webp" && webp.size < 1_900_000) return webp;
  for (const q of [0.85, 0.75, 0.65]) {
    const jpg = await toBlob(canvas, "image/jpeg", q);
    if (jpg && jpg.size < 1_900_000) return jpg;
  }
  throw new Error("The photo is still too large after resizing. Try a different photo.");
}
