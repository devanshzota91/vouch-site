import * as THREE from "three";
import type { Outfit, Pattern, Piece } from "@/data/outfits";

/* Deterministic random so textures look the same on every load. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/* ------------------------------------------------------------------ */
/* Carved wooden double doors                                          */
/* One canvas covers both leaves; each door samples its half.          */
/* ------------------------------------------------------------------ */
export function doorTextures(scale = 1) {
  const W = Math.round(1024 * scale), H = Math.round(1200 * scale);
  const k = W / 1024;
  const height = canvas(W, H);
  const h = height.ctx;
  const R = rng(7);

  // Height map: 128 = flat face, white = raised carving, black = cut groove.
  h.fillStyle = "rgb(120,120,120)";
  h.fillRect(0, 0, W, H);
  h.lineCap = "round";
  h.lineJoin = "round";

  const groove = (x: number, y: number, w: number, hh: number, r: number, width: number) => {
    h.strokeStyle = "rgb(40,40,40)";
    h.lineWidth = width * k;
    roundRect(h, x * k, y * k, w * k, hh * k, r * k);
    h.stroke();
    h.strokeStyle = "rgb(200,200,200)";
    h.lineWidth = width * 0.4 * k;
    roundRect(h, (x + width * 0.9) * k, (y + width * 0.9) * k, (w - width * 1.8) * k, (hh - width * 1.8) * k, r * k);
    h.stroke();
  };

  for (const side of [0, 1]) {
    const ox = side * 512;
    groove(ox + 34, 30, 444, 1140, 14, 16); // outer moulding
    groove(ox + 74, 70, 364, 300, 160, 12); // arched top panel
    groove(ox + 74, 820, 364, 300, 12, 12); // bottom panel
  }

  // Vine scrollwork running up both doors, mirrored across the seam.
  const vine = (mirror: boolean) => {
    const mx = (x: number) => (mirror ? 1024 - x : x) * k;
    h.strokeStyle = "rgb(235,235,235)";
    h.lineWidth = 9 * k;
    h.beginPath();
    h.moveTo(mx(150), 1090 * k);
    h.bezierCurveTo(mx(110), 980 * k, mx(330), 930 * k, mx(250), 840 * k);
    h.bezierCurveTo(mx(150), 730 * k, mx(150), 620 * k, mx(300), 560 * k);
    h.bezierCurveTo(mx(420), 510 * k, mx(400), 380 * k, mx(260), 330 * k);
    h.bezierCurveTo(mx(140), 290 * k, mx(170), 160 * k, mx(300), 120 * k);
    h.stroke();
    // Leaves along the vine
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const y = 1080 - t * 960;
      const x = 230 + Math.sin(t * 9) * 95;
      const a = (R() - 0.5) * 2.2;
      h.save();
      h.translate(mx(x), y * k);
      h.rotate(mirror ? -a : a);
      h.fillStyle = "rgb(225,225,225)";
      h.beginPath();
      h.ellipse(0, 0, 30 * k, 11 * k, 0, 0, Math.PI * 2);
      h.fill();
      h.strokeStyle = "rgb(150,150,150)";
      h.lineWidth = 2.5 * k;
      h.beginPath();
      h.moveTo(-26 * k, 0);
      h.lineTo(26 * k, 0);
      h.stroke();
      h.restore();
    }
    // Rosettes in the top and bottom panels
    for (const [x, y] of [[256, 215], [256, 970]]) {
      for (let p = 0; p < 8; p++) {
        h.save();
        h.translate(mx(x), y * k);
        h.rotate((p / 8) * Math.PI * 2);
        h.fillStyle = "rgb(230,230,230)";
        h.beginPath();
        h.ellipse(0, -42 * k, 16 * k, 40 * k, 0, 0, Math.PI * 2);
        h.fill();
        h.restore();
      }
      h.fillStyle = "rgb(255,255,255)";
      h.beginPath();
      h.arc(mx(x), y * k, 20 * k, 0, Math.PI * 2);
      h.fill();
    }
  };
  vine(false);
  vine(true);

  // Central medallion across the seam with CLOSET woven through the vines.
  const cx = 512 * k, cy = 590 * k;
  h.strokeStyle = "rgb(30,30,30)";
  h.lineWidth = 18 * k;
  h.beginPath();
  h.ellipse(cx, cy, 300 * k, 170 * k, 0, 0, Math.PI * 2);
  h.stroke();
  h.strokeStyle = "rgb(240,240,240)";
  h.lineWidth = 8 * k;
  h.beginPath();
  h.ellipse(cx, cy, 278 * k, 150 * k, 0, 0, Math.PI * 2);
  h.stroke();
  h.fillStyle = "rgb(80,80,80)";
  h.beginPath();
  h.ellipse(cx, cy, 270 * k, 142 * k, 0, 0, Math.PI * 2);
  h.fill();
  // Text mask (also used to gild the letters in the colour map)
  const mask = canvas(W, H);
  const m = mask.ctx;
  m.fillStyle = "#fff";
  m.textAlign = "center";
  m.textBaseline = "middle";
  m.font = `700 ${120 * k}px Georgia, 'Times New Roman', serif`;
  // Letter spacing by hand so the seam falls between O and S
  const letters = "CLOSET".split("");
  const step = 82 * k;
  letters.forEach((ch, i) => m.fillText(ch, cx + (i - 2.5) * step, cy + 6 * k));
  // Vine that weaves over and under the letters
  m.strokeStyle = "#fff";
  m.lineWidth = 7 * k;
  m.beginPath();
  m.moveTo(cx - 260 * k, cy + 40 * k);
  for (let x = -260; x <= 260; x += 10) m.lineTo(cx + x * k, cy + (40 * Math.cos(x / 38)) * k);
  m.stroke();
  h.drawImage(mask.c, 0, 0);

  // Colour map: walnut with vertical grain, darkened in grooves, gilded letters.
  const color = canvas(W, H);
  const c = color.ctx;
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#4a2a17");
  g.addColorStop(0.5, "#6b3f22");
  g.addColorStop(1, "#4a2a17");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) {
    const x = R() * W;
    c.strokeStyle = `rgba(${R() < 0.5 ? "30,14,6" : "140,90,50"},${0.05 + R() * 0.12})`;
    c.lineWidth = (0.6 + R() * 2.2) * k;
    c.beginPath();
    c.moveTo(x, 0);
    let xx = x;
    for (let y = 0; y <= H; y += 40 * k) {
      xx += (R() - 0.5) * 3 * k;
      c.lineTo(xx + Math.sin(y / (90 * k) + i) * 2 * k, y);
    }
    c.stroke();
  }
  const cd = c.getImageData(0, 0, W, H);
  const hd = h.getImageData(0, 0, W, H).data;
  const md = m.getImageData(0, 0, W, H).data;
  const d = cd.data;
  for (let i = 0; i < d.length; i += 4) {
    const hv = hd[i] / 255;
    const shade = 0.45 + 0.75 * hv;
    d[i] = Math.min(255, d[i] * shade);
    d[i + 1] = Math.min(255, d[i + 1] * shade);
    d[i + 2] = Math.min(255, d[i + 2] * shade);
    if (md[i] > 128) { // gold leaf
      d[i] = 214; d[i + 1] = 172; d[i + 2] = 92;
    }
  }
  c.putImageData(cd, 0, 0);

  return { map: tex(color.c), bump: tex(height.c, false) };
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ------------------------------------------------------------------ */
/* Floors                                                              */
/* ------------------------------------------------------------------ */
export function herringbone() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const R = rng(3);
  ctx.fillStyle = "#3d2516";
  ctx.fillRect(0, 0, S, S);
  const pw = 32, pl = 128;
  ctx.save();
  ctx.translate(S / 2, S / 2);
  ctx.rotate(Math.PI / 4);
  for (let row = -8; row < 8; row++) {
    for (let col = -8; col < 8; col++) {
      const x = col * pl, y = row * pw * 2;
      for (const flip of [0, 1]) {
        const tone = 70 + R() * 40;
        ctx.fillStyle = `rgb(${tone + 30},${tone * 0.68},${tone * 0.42})`;
        ctx.save();
        ctx.translate(x + flip * pw, y + flip * pw);
        if (flip) ctx.rotate(Math.PI / 2);
        ctx.fillRect(0, 0, pl - 2, pw - 2);
        ctx.restore();
      }
    }
  }
  ctx.restore();
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(7, 7);
  return t;
}

export function marble() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const R = rng(11);
  ctx.fillStyle = "#e9e4dc";
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = `rgba(120,110,100,${0.05 + R() * 0.15})`;
    ctx.lineWidth = 0.5 + R() * 2;
    ctx.beginPath();
    let x = R() * S, y = R() * S;
    ctx.moveTo(x, y);
    for (let j = 0; j < 12; j++) { x += (R() - 0.3) * 60; y += (R() - 0.5) * 60; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

export function rug() {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  ctx.fillStyle = "#1a1020";
  ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); ctx.fill();
  for (let r = S / 2 - 12, i = 0; r > 40; r -= 26, i++) {
    ctx.strokeStyle = i % 2 ? "rgba(242,182,50,.55)" : "rgba(230,38,107,.35)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2); ctx.stroke();
  }
  return tex(c);
}

/* ------------------------------------------------------------------ */
/* Fabric patterns for garments                                        */
/* ------------------------------------------------------------------ */
export function fabric(pattern: Pattern, base: string, accent = "#222", seed = 1) {
  const S = 128;
  const { c, ctx } = canvas(S, S);
  paintPattern(ctx, pattern, base, accent, 0, 0, S, S, seed);
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function paintPattern(ctx: CanvasRenderingContext2D, pattern: Pattern, base: string, accent: string, x: number, y: number, w: number, h: number, seed: number) {
  const R = rng(seed);
  ctx.save();
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  if (pattern === "cheetah") {
    for (let i = 0; i < (w * h) / 220; i++) {
      const px = x + R() * w, py = y + R() * h, r = 3 + R() * 5;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.8, R() * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(120,70,20,.5)";
      ctx.beginPath(); ctx.arc(px, py, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pattern === "check") {
    ctx.strokeStyle = accent; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
    for (let i = 0; i < w; i += 14) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i, y + h); ctx.stroke(); }
    for (let i = 0; i < h; i += 14) { ctx.beginPath(); ctx.moveTo(x, y + i); ctx.lineTo(x + w, y + i); ctx.stroke(); }
  } else if (pattern === "denim") {
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1;
    for (let i = -h; i < w; i += 4) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.stroke(); }
  } else if (pattern === "embroidery") {
    ctx.strokeStyle = accent; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const px = x + R() * w, py = y + R() * h;
      ctx.beginPath(); ctx.arc(px, py, 4 + R() * 4, 0, Math.PI * 1.5); ctx.stroke();
    }
  } else if (pattern === "stripe") {
    ctx.fillStyle = accent; ctx.globalAlpha = 0.6;
    for (let i = 0; i < w; i += 12) ctx.fillRect(x + i, y, 4, h);
  } else if (pattern === "camo") {
    for (let i = 0; i < (w * h) / 500; i++) {
      ctx.fillStyle = R() < 0.5 ? accent : "#8a8f63";
      ctx.beginPath(); ctx.ellipse(x + R() * w, y + R() * h, 8 + R() * 12, 5 + R() * 8, R() * 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Holographic outfit cards for the centre ring                        */
/* ------------------------------------------------------------------ */
export function outfitCard(o: Outfit, index: number) {
  const W = 512, H = 720;
  const { c, ctx } = canvas(W, H);
  // Glass panel
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "rgba(40,140,170,0.28)");
  bg.addColorStop(1, "rgba(20,60,90,0.18)");
  ctx.fillStyle = bg;
  roundRect(ctx, 6, 6, W - 12, H - 12, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(140,245,255,0.95)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // Corner ticks for the sci-fi frame
  ctx.strokeStyle = "#bffbff";
  ctx.lineWidth = 6;
  for (const [x, y, dx, dy] of [[18, 18, 1, 1], [W - 18, 18, -1, 1], [18, H - 18, 1, -1], [W - 18, H - 18, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + dy * 40); ctx.lineTo(x, y); ctx.lineTo(x + dx * 40, y); ctx.stroke();
  }
  // Scanlines
  ctx.fillStyle = "rgba(160,250,255,0.06)";
  for (let y = 10; y < H; y += 6) ctx.fillRect(10, y, W - 20, 2);
  // Header
  ctx.fillStyle = "#bffbff";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(`LOOK ${String(index + 1).padStart(2, "0")}`, 36, 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 40px system-ui, sans-serif";
  wrap(ctx, o.name.toUpperCase(), 36, 104, W - 72, 44);

  // Flat-lay figure
  const ox = W / 2, top = 190;
  const find = (...k: Piece["kind"][]) => o.pieces.find((p) => k.includes(p.kind));
  const outer = find("jacket", "blazer", "overshirt", "kurta", "shell");
  const top1 = find("top");
  const pants = find("pants");
  const shoes = find("shoes", "boots", "loafers", "mojari");
  const hat = find("cap", "beanie", "bucket", "fedora");
  const glasses = find("glasses");
  const tie = find("tie");
  const stole = find("stole");
  const chain = find("chain");
  const watch = find("watch");
  const square = find("square");

  // head silhouette for scale
  ctx.fillStyle = "rgba(150,240,255,0.25)";
  ctx.beginPath(); ctx.ellipse(ox, top + 34, 30, 36, 0, 0, Math.PI * 2); ctx.fill();
  if (hat) drawHat(ctx, hat, ox, top + 6);
  if (glasses) {
    ctx.fillStyle = glasses.color;
    roundRect(ctx, ox - 30, top + 26, 26, 14, 5); ctx.fill();
    roundRect(ctx, ox + 4, top + 26, 26, 14, 5); ctx.fill();
    ctx.fillRect(ox - 4, top + 30, 8, 3);
  }
  const ty = top + 78;
  const kurtaLen = outer?.kind === "kurta" ? 250 : 170;
  if (pants) {
    const py = ty + 150;
    clipPaint(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(ox - 62, py); ctx.lineTo(ox + 62, py); ctx.lineTo(ox + 66, py + 230); ctx.lineTo(ox + 12, py + 230);
      ctx.lineTo(ox, py + 60); ctx.lineTo(ox - 12, py + 230); ctx.lineTo(ox - 66, py + 230); ctx.closePath();
    }, pants, 20);
  }
  if (top1) {
    clipPaint(ctx, () => torso(ctx, ox, ty, 150, 160, 28), top1, 30);
  }
  if (tie) {
    ctx.fillStyle = tie.color;
    ctx.beginPath(); ctx.moveTo(ox - 9, ty + 8); ctx.lineTo(ox + 9, ty + 8); ctx.lineTo(ox + 13, ty + 120); ctx.lineTo(ox, ty + 138); ctx.lineTo(ox - 13, ty + 120); ctx.closePath(); ctx.fill();
  }
  if (outer) {
    const open = outer.kind !== "kurta";
    clipPaint(ctx, () => {
      if (open) {
        // two front panels leaving the shirt visible in the middle
        torsoHalf(ctx, ox, ty, 170, kurtaLen, -1);
        torsoHalf(ctx, ox, ty, 170, kurtaLen, 1);
      } else torso(ctx, ox, ty, 170, kurtaLen, 34);
    }, outer, 40);
  }
  if (stole) {
    ctx.strokeStyle = stole.color; ctx.lineWidth = 16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ox - 60, ty + 6); ctx.quadraticCurveTo(ox, ty + 40, ox + 60, ty + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox + 52, ty + 10); ctx.lineTo(ox + 62, ty + 190); ctx.stroke();
  }
  if (chain) {
    ctx.strokeStyle = chain.color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ox, ty + 4, 34, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  if (square) { ctx.fillStyle = square.color; ctx.beginPath(); ctx.moveTo(ox - 66, ty + 52); ctx.lineTo(ox - 40, ty + 52); ctx.lineTo(ox - 53, ty + 38); ctx.closePath(); ctx.fill(); }
  if (watch) {
    ctx.fillStyle = watch.color; ctx.beginPath(); ctx.arc(ox + 112, ty + 150, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b2a33"; ctx.beginPath(); ctx.arc(ox + 112, ty + 150, 8, 0, Math.PI * 2); ctx.fill();
  }
  if (shoes) {
    const sy = ty + 150 + 236;
    for (const s of [-1, 1]) {
      ctx.fillStyle = shoes.color;
      ctx.beginPath();
      const x0 = ox + s * 40;
      const tall = shoes.kind === "boots" ? 26 : 0;
      ctx.moveTo(x0 - 24, sy - tall); ctx.lineTo(x0 + 24, sy - tall); ctx.lineTo(x0 + 28 * s + 10 * s, sy + 22);
      ctx.lineTo(x0 - 26, sy + 22); ctx.closePath(); ctx.fill();
      if (shoes.accent) { ctx.fillStyle = shoes.accent; ctx.fillRect(x0 - 26, sy + 16, 62 * (s > 0 ? 1 : 0.9), 6); }
    }
  }
  // Item list
  ctx.fillStyle = "rgba(220,252,255,0.92)";
  ctx.font = "500 19px system-ui, sans-serif";
  const listY = H - 26 - Math.min(o.pieces.length, 4) * 24;
  o.pieces.slice(0, 4).forEach((p, i) => {
    ctx.fillStyle = p.color; ctx.fillRect(36, listY + i * 24 - 12, 12, 12);
    ctx.fillStyle = "rgba(220,252,255,0.92)"; ctx.fillText(p.name, 58, listY + i * 24);
  });
  const t = tex(c);
  return t;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > max && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test;
  }
  ctx.fillText(line, x, y);
}

function torso(ctx: CanvasRenderingContext2D, ox: number, y: number, w: number, h: number, sleeve: number) {
  ctx.beginPath();
  ctx.moveTo(ox - w / 2, y + 10);
  ctx.lineTo(ox - w / 2 - sleeve, y + 120);
  ctx.lineTo(ox - w / 2 - sleeve + 24, y + 128);
  ctx.lineTo(ox - w / 2 + 12, y + 60);
  ctx.lineTo(ox - w / 2 + 14, y + h);
  ctx.lineTo(ox + w / 2 - 14, y + h);
  ctx.lineTo(ox + w / 2 - 12, y + 60);
  ctx.lineTo(ox + w / 2 + sleeve - 24, y + 128);
  ctx.lineTo(ox + w / 2 + sleeve, y + 120);
  ctx.lineTo(ox + w / 2, y + 10);
  ctx.quadraticCurveTo(ox, y - 6, ox - w / 2, y + 10);
  ctx.closePath();
}
function torsoHalf(ctx: CanvasRenderingContext2D, ox: number, y: number, w: number, h: number, s: number) {
  ctx.moveTo(ox + s * 14, y + 4);
  ctx.lineTo(ox + s * w / 2, y + 10);
  ctx.lineTo(ox + s * (w / 2 + 40), y + 150);
  ctx.lineTo(ox + s * (w / 2 + 14), y + 158);
  ctx.lineTo(ox + s * (w / 2 - 12), y + 60);
  ctx.lineTo(ox + s * (w / 2 - 14), y + h);
  ctx.lineTo(ox + s * 22, y + h);
  ctx.lineTo(ox + s * 22, y + 70);
  ctx.closePath();
}
function clipPaint(ctx: CanvasRenderingContext2D, shape: () => void, p: Piece, seed: number) {
  ctx.save();
  shape();
  ctx.clip();
  paintPattern(ctx, p.pattern ?? "solid", p.color, p.accent ?? "#222", 0, 0, 512, 720, seed);
  // soft shading so garments read as fabric
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, "rgba(0,0,0,.25)"); g.addColorStop(0.5, "rgba(255,255,255,.06)"); g.addColorStop(1, "rgba(0,0,0,.25)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 720);
  ctx.restore();
  ctx.save();
  shape();
  ctx.strokeStyle = "rgba(190,250,255,.55)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function drawHat(ctx: CanvasRenderingContext2D, p: Piece, ox: number, y: number) {
  ctx.fillStyle = p.color;
  ctx.beginPath();
  if (p.kind === "cap") { ctx.ellipse(ox, y + 22, 36, 24, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(ox - 4, y + 18, 58, 8); }
  else if (p.kind === "beanie") { ctx.ellipse(ox, y + 24, 36, 30, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(ox - 36, y + 18, 72, 12); }
  else if (p.kind === "bucket") { ctx.ellipse(ox, y + 22, 32, 24, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(ox - 50, y + 32); ctx.lineTo(ox + 50, y + 32); ctx.lineTo(ox + 36, y + 18); ctx.lineTo(ox - 36, y + 18); ctx.fill(); }
  else { ctx.fillRect(ox - 28, y - 4, 56, 28); ctx.beginPath(); ctx.ellipse(ox, y + 24, 60, 9, 0, 0, Math.PI * 2); ctx.fill(); }
}
