// Abstract two-colour images made with 8×8 ordered (Bayer) dithering.
//
// Every canvas with [data-dither] gets a field of soft blobs plus a sine wave,
// generated from its seed. Pixels above the Bayer threshold are painted in
// --dither; the rest stay transparent, so the page background shows through
// in either theme.
//
// Hovering the closest [data-dither-host] brings the field to life: each blob
// wanders on its own path and breathes in size and strength, the wave
// travels, and the space itself warps, so the whole pattern keeps morphing.
// The Bayer grid stays put, so the motion reads as pixels flipping. On leave
// it eases to a stop and keeps whatever shape it reached.

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30,
  54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

const TIME_SCALE = 1.4; // field seconds per real second at full hover speed
const EASE = 4; // how quickly speed follows hover in/out
const WARP = 7; // how far space bends, in field units
const WARP_FREQ = 0.045;

interface Blob {
  x: number;
  y: number;
  s: number;
  w: number;
  // wandering path
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  px: number;
  py: number;
  // breathing
  fs: number;
  ps: number;
  fw: number;
  pw: number;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** sin(t·f + p) − sin(p): oscillates, and is exactly 0 at rest (t = 0). */
const wobble = (t: number, f: number, p: number) => Math.sin(t * f + p) - Math.sin(p);

class DitherImage {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private image: ImageData;
  private pixels: Uint32Array;
  private cols: number;
  private rows: number;
  private k: number;
  private blobs: Blob[];
  private fx: number;
  private fy: number;
  private phase: number;
  private fade: Float32Array;
  private warpX: Float32Array;
  private warpY: Float32Array;
  private color = 0;

  t = 0;
  speed = 0;
  target = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const data = canvas.dataset;
    const seed = Number(data.seed ?? 1);
    const fieldWidth = Number(data.field ?? 160);
    this.cols = Number(data.cols ?? 160);
    this.rows = Math.max(1, Math.round(this.cols * Number(data.aspect ?? 0.625)));
    this.k = fieldWidth / this.cols;

    canvas.width = this.cols;
    canvas.height = this.rows;
    this.ctx = canvas.getContext("2d")!;
    this.image = this.ctx.createImageData(this.cols, this.rows);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.warpX = new Float32Array(this.rows);
    this.warpY = new Float32Array(this.cols);

    // The resting shape: the same draws, in the same order, as before.
    const r = rng(seed * 7919);
    const width = this.cols * this.k;
    const height = this.rows * this.k;
    const shapes = Array.from({ length: 3 + Math.floor(r() * 3) }, () => ({
      x: r() * width,
      y: r() * height,
      s: 10 + r() * 26,
      w: 0.6 + r() * 0.8,
    }));
    this.fx = 0.02 + r() * 0.06;
    this.fy = 0.02 + r() * 0.06;
    this.phase = r() * 6.28;

    // How each blob moves once the image comes alive.
    this.blobs = shapes.map((shape) => ({
      ...shape,
      ax: 16 + r() * 22,
      ay: 9 + r() * 14,
      fx: 0.35 + r() * 0.5,
      fy: 0.3 + r() * 0.45,
      px: r() * 6.28,
      py: r() * 6.28,
      fs: 0.4 + r() * 0.6,
      ps: r() * 6.28,
      fw: 0.3 + r() * 0.5,
      pw: r() * 6.28,
    }));

    // Optional alpha fade towards the edges (fractions of width/height).
    const fadeX = Number(data.fadeX ?? 0);
    const fadeY = Number(data.fadeY ?? 0);
    this.fade = new Float32Array(this.cols * this.rows);
    for (let cy = 0; cy < this.rows; cy++) {
      const v = (cy + 0.5) / this.rows;
      const fy = fadeY ? smooth(Math.min(v, 1 - v) / fadeY) : 1;
      for (let cx = 0; cx < this.cols; cx++) {
        const u = (cx + 0.5) / this.cols;
        const fx = fadeX ? smooth(Math.min(u, 1 - u) / fadeX) : 1;
        this.fade[cy * this.cols + cx] = fx * fy;
      }
    }

    this.readColor();
  }

  readColor() {
    const value = getComputedStyle(this.canvas).getPropertyValue("--dither").trim() || "#1e5a3c";
    // Let the canvas normalise any CSS colour to #rrggbb.
    this.ctx.fillStyle = value;
    const n = parseInt(String(this.ctx.fillStyle).slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    this.color = (b << 16) | (g << 8) | r; // little-endian RGBA without alpha
  }

  render() {
    const { cols, rows, k, pixels, fade, color, warpX, warpY } = this;
    const t = this.t;
    const alive = t !== 0;

    // Blob state for this frame.
    const n = this.blobs.length;
    const bx = new Float64Array(n);
    const by = new Float64Array(n);
    const bw = new Float64Array(n);
    const b2s2 = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const b = this.blobs[i];
      bx[i] = b.x + b.ax * wobble(t, b.fx, b.px);
      by[i] = b.y + b.ay * wobble(t, b.fy, b.py);
      const s = b.s * (1 + 0.35 * wobble(t, b.fs, b.ps));
      b2s2[i] = 2 * s * s;
      bw[i] = b.w * (1 + 0.3 * wobble(t, b.fw, b.pw));
    }

    // The wave travels and its frequencies drift a little.
    const fx = this.fx * (1 + 0.25 * Math.sin(t * 0.37));
    const fy = this.fy * (1 + 0.25 * Math.sin(t * 0.29 + 1));
    const phase = this.phase + t * 1.1;

    // Domain warp: x bends with the row, y with the column.
    for (let cy = 0; cy < rows; cy++) {
      const y = cy * k;
      warpX[cy] = alive ? WARP * (Math.sin(y * WARP_FREQ + t * 0.8) - Math.sin(y * WARP_FREQ)) : 0;
    }
    for (let cx = 0; cx < cols; cx++) {
      const x = cx * k;
      warpY[cx] = alive ? WARP * (Math.cos(x * WARP_FREQ * 0.9 + t * 0.6) - Math.cos(x * WARP_FREQ * 0.9)) : 0;
    }

    for (let cy = 0; cy < rows; cy++) {
      const row = cy * cols;
      const bayerRow = (cy & 7) * 8;
      const wx = warpX[cy];
      for (let cx = 0; cx < cols; cx++) {
        const x = cx * k + wx;
        const y = cy * k + warpY[cx];

        let v = 0;
        for (let i = 0; i < n; i++) {
          const ex = x - bx[i];
          const ey = y - by[i];
          v += bw[i] * Math.exp(-(ex * ex + ey * ey) / b2s2[i]);
        }
        v += 0.25 * Math.sin(x * fx + Math.cos(y * fy) * 2 + phase);
        v = Math.min(1, Math.max(0, v * 0.7));

        const index = row + cx;
        if (v > BAYER[bayerRow + (cx & 7)]) {
          pixels[index] = ((Math.round(255 * fade[index]) << 24) | color) >>> 0;
        } else {
          pixels[index] = 0;
        }
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
  }
}

const images: DitherImage[] = [];
const running = new Set<DitherImage>();
let last = 0;
let frame = 0;

function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const image of running) {
    image.speed += (image.target - image.speed) * (1 - Math.exp(-dt * EASE));
    image.t += dt * image.speed * TIME_SCALE;
    image.render();
    if (image.target === 0 && image.speed < 0.005) {
      image.speed = 0;
      running.delete(image);
    }
  }
  frame = running.size ? requestAnimationFrame(tick) : 0;
}

function start(image: DitherImage) {
  image.target = 1;
  running.add(image);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

function stop(image: DitherImage) {
  image.target = 0;
}

let initialised = false;

export function initDither() {
  if (initialised) return;
  initialised = true;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  for (const canvas of document.querySelectorAll<HTMLCanvasElement>("canvas[data-dither]")) {
    const image = new DitherImage(canvas);
    image.render();
    images.push(image);

    if (canvas.dataset.interactive === undefined) continue;
    const host = canvas.closest<HTMLElement>("[data-dither-host]") ?? canvas;
    // With data-idle, the image only stays alive while the pointer keeps
    // moving over it, and settles that many ms after it stops.
    const idle = Number(canvas.dataset.idle ?? 0);
    let idleTimer = 0;

    const enter = () => !reduceMotion.matches && start(image);
    const leave = () => {
      clearTimeout(idleTimer);
      stop(image);
    };

    // Start on pointer movement rather than on enter: browsers also report
    // "pointer entered" when a page loads under a resting cursor, which
    // isn't a hover.
    host.addEventListener("pointermove", () => {
      enter();
      if (idle) {
        clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => stop(image), idle);
      }
    });
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);

    // Never animate off screen.
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) leave();
    }).observe(canvas);
  }

  // Repaint in the new colour when the theme changes.
  new MutationObserver(() => {
    for (const image of images) {
      image.readColor();
      image.render();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
