// The avatar pipeline's single source of truth.
//
// paintAvatar draws one avatar into any square canvas: circle crop, a
// deterministic image-treatment style, then the free plan's watermark. The
// browser tool (components/native/PfpTool.tsx) and the sample-image script
// (scripts/make-samples.ts, under @napi-rs/canvas) both call this exact
// function, so a sample PNG on a page is genuinely what the tool makes of
// that input — one pipeline, two runtimes.
//
// The module touches no DOM at import time: the only document use is inside
// defaultNewCanvas, which runs client-side only. Every pixel operation is
// plain arithmetic on ImageData (no ctx.filter for the pixel style, no
// imageSmoothingEnabled), so the browser and the script produce identical
// output for identical input.

export type PfpStyleId =
  | "plain"
  | "ring"
  | "cartoon"
  | "pixel"
  | "neon"
  | "watercolor"
  | "pride"
  | "gaming";

export type RenderPhoto = { src: CanvasImageSource; width: number; height: number };
export type RenderOffset = { x: number; y: number };

const INK = "#14170b";
const LIME = "#ddf247";
const PRIDE = ["#e40303", "#ff8c00", "#ffed00", "#008026", "#004dff", "#750787"];

type AnyCanvas = HTMLCanvasElement;

function defaultNewCanvas(width: number, height: number): AnyCanvas {
  if (typeof document === "undefined") {
    throw new Error("newCanvas factory required outside the browser");
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Paint the avatar into a square canvas: circle crop, style, watermark. */
export function paintAvatar(
  canvas: AnyCanvas,
  photo: RenderPhoto,
  zoom: number,
  offset: RenderOffset,
  style: PfpStyleId,
  watermark: boolean,
  newCanvas: (width: number, height: number) => AnyCanvas = defaultNewCanvas,
) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  if (!ctx || !size) return;
  ctx.clearRect(0, 0, size, size);

  const ringWidth = style === "plain" ? 0 : Math.round(size * 0.055);
  const photoR = style === "plain" ? size / 2 : size / 2 - ringWidth * 0.72;
  const base = Math.max((photoR * 2) / photo.width, (photoR * 2) / photo.height) * (zoom / 100);
  const dw = photo.width * base;
  const dh = photo.height * base;
  const maxX = Math.max(0, (dw - photoR * 2) / 2);
  const maxY = Math.max(0, (dh - photoR * 2) / 2);
  const cx = size / 2 + offset.x * maxX;
  const cy = size / 2 + offset.y * maxY;

  // Draw the photo (mapped through `w` so passes can reuse one geometry).
  const drawPhotoInto = (target: CanvasRenderingContext2D, w: number) => {
    const s = w / size;
    target.drawImage(photo.src, (cx - dw / 2) * s, (cy - dh / 2) * s, dw * s, dh * s);
  };

  ctx.save();
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, photoR, 0, Math.PI * 2);
  ctx.clip();

  if (style === "cartoon") {
    // Flat poster tones: boost, then quantise each channel on an offscreen pass.
    const tmp = newCanvas(size, size);
    tmp.width = size;
    tmp.height = size;
    const tctx = tmp.getContext("2d");
    if (tctx) {
      tctx.filter = "saturate(1.6) contrast(1.2)";
      drawPhotoInto(tctx, size);
      tctx.filter = "none";
      const frame = tctx.getImageData(0, 0, size, size);
      const px = frame.data;
      for (let i = 0; i < px.length; i += 4) {
        px[i] = Math.round(px[i] / 51) * 51;
        px[i + 1] = Math.round(px[i + 1] / 51) * 51;
        px[i + 2] = Math.round(px[i + 2] / 51) * 51;
      }
      tctx.putImageData(frame, 0, 0);
      ctx.drawImage(tmp, 0, 0);
    }
  } else if (style === "pixel") {
    // Chunky pixels: sample the crop into a small grid, then rebuild the big
    // square with hard, nearest-neighbour edges — arithmetic both runtimes do
    // identically (no smoothing flag needed).
    const grid = Math.max(24, Math.round(size / 13));
    const tmp = newCanvas(grid, grid);
    tmp.width = grid;
    tmp.height = grid;
    const tctx = tmp.getContext("2d");
    if (tctx) {
      drawPhotoInto(tctx, grid);
      const small = tctx.getImageData(0, 0, grid, grid);
      const big = newCanvas(size, size);
      big.width = size;
      big.height = size;
      const bctx = big.getContext("2d");
      if (bctx) {
        const out = bctx.createImageData(size, size);
        const src = small.data;
        const dst = out.data;
        for (let y = 0; y < size; y++) {
          const row = Math.min(grid - 1, Math.floor(((y + 0.5) * grid) / size)) * grid;
          for (let x = 0; x < size; x++) {
            const col = Math.min(grid - 1, Math.floor(((x + 0.5) * grid) / size));
            const si = (row + col) * 4;
            const di = (y * size + x) * 4;
            dst[di] = src[si];
            dst[di + 1] = src[si + 1];
            dst[di + 2] = src[si + 2];
            dst[di + 3] = src[si + 3];
          }
        }
        bctx.putImageData(out, 0, 0);
        ctx.drawImage(big, 0, 0);
      }
    }
  } else {
    const filter =
      style === "neon"
        ? "saturate(1.8) contrast(1.12) brightness(0.9)"
        : style === "watercolor"
          ? `saturate(1.3) blur(${Math.max(1, size * 0.006).toFixed(1)}px)`
          : style === "gaming"
            ? "saturate(0.7) contrast(1.15) brightness(0.8)"
            : "none";
    if (filter !== "none") ctx.filter = filter;
    drawPhotoInto(ctx, size);
    ctx.filter = "none";
    if (style === "watercolor") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(0, 0, size, size);
    }
    if (style === "gaming") {
      // Vignette + scanlines: a scrim over the photograph, inside the circle.
      const edge = ctx.createRadialGradient(size / 2, size / 2, size * 0.28, size / 2, size / 2, photoR);
      edge.addColorStop(0, "rgba(10, 12, 5, 0)");
      edge.addColorStop(1, "rgba(10, 12, 5, 0.5)");
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "rgba(10, 12, 5, 0.16)";
      for (let y = 0; y < size; y += Math.max(3, Math.round(size * 0.02))) {
        ctx.fillRect(0, y, size, Math.max(1, size * 0.008));
      }
    }
  }
  ctx.restore();

  if (ringWidth) {
    const radius = photoR + ringWidth / 2;
    ctx.lineWidth = ringWidth;
    if (style === "pride") {
      const gap = 0.012;
      PRIDE.forEach((color, index) => {
        const from = (index / 6) * Math.PI * 2 - Math.PI / 2;
        const to = ((index + 1) / 6) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.arc(size / 2, size / 2, radius, from + gap, to - gap);
        ctx.stroke();
      });
    } else {
      if (style === "neon") {
        ctx.shadowColor = LIME;
        ctx.shadowBlur = size * 0.06;
      }
      ctx.strokeStyle = style === "neon" ? LIME : INK;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  if (watermark) {
    const fs = Math.max(10, Math.round(size * 0.052));
    ctx.font = `700 ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(10, 12, 5, 0.6)";
    ctx.shadowBlur = fs * 0.35;
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillText("Pfp Maker", size / 2, size - fs * 0.95);
    ctx.shadowBlur = 0;
  }
}
