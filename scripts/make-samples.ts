// @ts-nocheck
// Renders the sample images the site ships with the exact pipeline code the
// browser tool runs (lib/pfp-render.ts via paintAvatar):
//   public/images/sample-portrait.png  — the sample INPUT (a portrait drawn
//     here in deterministic canvas shapes, CC0: anyone may use it)
//   public/images/sample-avatar-512.png — what the tool makes of it on the
//     free plan: cartoon style, 512 px, watermarked
// Re-run: node --experimental-strip-types scripts/make-samples.ts
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { mkdirSync, writeFileSync } from "node:fs";
import { paintAvatar } from "../lib/pfp-render.ts";

GlobalFonts.registerFromPath(".cache/fonts/AtkinsonHyperlegible-Bold.ttf", "Atkinson Hyperlegible");

const INK = "#14170b";
const SKIN = "#e8b98d";
const SKIN_SHADE = "#cf9d72";
const HAIR = "#463021";
const HOODIE = "#3f4433";
const HOODIE_DARK = "#313626";
const PAPER = "#d7d2c5";
const PAPER_LIGHT = "#e4dfd0";

/** The sample portrait: a flat, deterministic illustration (no rights attached). */
function drawPortrait(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const s = size / 640;
  const x = (v) => v * s;

  // Background: warm paper with a soft light disc behind the head.
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = PAPER_LIGHT;
  ctx.beginPath();
  ctx.arc(x(320), x(290), x(196), 0, Math.PI * 2);
  ctx.fill();

  // Hoodie shoulders.
  ctx.fillStyle = HOODIE;
  ctx.beginPath();
  ctx.ellipse(x(320), x(612), x(238), x(172), 0, 0, Math.PI * 2);
  ctx.fill();
  // Collar shade behind the neck.
  ctx.fillStyle = HOODIE_DARK;
  ctx.beginPath();
  ctx.ellipse(x(320), x(524), x(118), x(64), 0, 0, Math.PI * 2);
  ctx.fill();

  // Neck (a shade band keeps the chin from melting into it).
  ctx.fillStyle = SKIN;
  ctx.fillRect(x(294), x(386), x(52), x(102));
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(x(294), x(386), x(52), x(24));

  // Head and ears.
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(x(320), x(296), x(106), x(122), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x(212), x(302), x(16), x(24), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x(428), x(302), x(16), x(24), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.ellipse(x(212), x(302), x(8), x(13), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x(428), x(302), x(8), x(13), 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair: crown plus a fringe swoosh across the forehead.
  ctx.fillStyle = HAIR;
  ctx.beginPath();
  ctx.ellipse(x(320), x(210), x(116), x(74), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x(212), x(304));
  ctx.quadraticCurveTo(x(204), x(196), x(320), x(180));
  ctx.quadraticCurveTo(x(440), x(192), x(430), x(310));
  ctx.quadraticCurveTo(x(404), x(238), x(328), x(244));
  ctx.quadraticCurveTo(x(258), x(250), x(212), x(304));
  ctx.fill();
  ctx.fillRect(x(200), x(296), x(14), x(30));
  ctx.fillRect(x(426), x(296), x(14), x(30));

  // Brows.
  ctx.fillStyle = HAIR;
  ctx.save();
  ctx.translate(x(272), x(268));
  ctx.rotate(-0.08);
  ctx.fillRect(x(-25), x(-5), x(50), x(10));
  ctx.restore();
  ctx.save();
  ctx.translate(x(368), x(268));
  ctx.rotate(0.08);
  ctx.fillRect(x(-25), x(-5), x(50), x(10));
  ctx.restore();

  // Eyes.
  ctx.fillStyle = "#fdfcf8";
  ctx.beginPath();
  ctx.ellipse(x(272), x(300), x(24), x(15), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x(368), x(300), x(24), x(15), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3d2f23";
  ctx.beginPath();
  ctx.arc(x(274), x(301), x(9.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x(366), x(301), x(9.5), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fdfcf8";
  ctx.beginPath();
  ctx.arc(x(278), x(297), x(3), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x(370), x(297), x(3), 0, Math.PI * 2);
  ctx.fill();

  // Nose and a slight smile.
  ctx.strokeStyle = SKIN_SHADE;
  ctx.lineWidth = x(6);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x(322), x(300));
  ctx.lineTo(x(312), x(336));
  ctx.quadraticCurveTo(x(318), x(346), x(332), x(340));
  ctx.stroke();
  ctx.strokeStyle = "#b0714d";
  ctx.beginPath();
  ctx.arc(x(320), x(350), x(24), 0.35, Math.PI - 0.35);
  ctx.stroke();

  // Blush.
  ctx.fillStyle = "rgba(219, 112, 84, 0.16)";
  ctx.beginPath();
  ctx.arc(x(246), x(330), x(18), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x(394), x(330), x(18), 0, Math.PI * 2);
  ctx.fill();

  // Glasses (the subject reads well through every style).
  ctx.strokeStyle = INK;
  ctx.lineWidth = x(5);
  ctx.beginPath();
  ctx.arc(x(272), x(300), x(46), 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x(368), x(300), x(46), 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(318), x(294));
  ctx.quadraticCurveTo(x(320), x(286), x(322), x(294));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(226), x(296));
  ctx.lineTo(x(204), x(288));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(414), x(296));
  ctx.lineTo(x(436), x(288));
  ctx.stroke();

  // Hoodie drawstrings.
  ctx.strokeStyle = PAPER_LIGHT;
  ctx.lineWidth = x(5);
  ctx.beginPath();
  ctx.moveTo(x(300), x(566));
  ctx.lineTo(x(295), x(606));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x(340), x(566));
  ctx.lineTo(x(345), x(606));
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x(295), x(610), x(4), 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x(345), x(610), x(4), 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function save(canvas, path) {
  mkdirSync("public/images", { recursive: true });
  writeFileSync(path, canvas.toBuffer("image/png"));
  console.log(path, canvas.width + "x" + canvas.height);
}

const portrait = drawPortrait(640);
save(portrait, "public/images/sample-portrait.png");

// The free plan's honest output: cartoon style, 512 px, watermarked — the
// same call the browser tool makes.
const out = createCanvas(512, 512);
paintAvatar(
  out,
  { src: portrait, width: 640, height: 640 },
  100,
  { x: 0, y: 0 },
  "cartoon",
  true,
  (w, h) => createCanvas(w, h),
);
save(out, "public/images/sample-avatar-512.png");
