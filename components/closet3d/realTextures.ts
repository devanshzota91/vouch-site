import * as THREE from "three";

/*
 * Procedural textures aimed at realism: carved mahogany doors with a proper height
 * field and normal map, panelled walls, stone, and garment "cut-outs" painted with
 * shading so they read as real clothes in the display cabinets.
 */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function make(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, x: c.getContext("2d", { willReadFrequently: true })! };
}
function tex(c: HTMLCanvasElement, srgb = true, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function rr(x: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, r: number) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + W, Y, X + W, Y + H, r);
  x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r);
  x.arcTo(X, Y, X + W, Y, r);
  x.closePath();
}

/** Height field to tangent-space normal map. */
function normalFromHeight(h: HTMLCanvasElement, strength: number) {
  const W = h.width, H = h.height;
  const src = h.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, W, H).data;
  const out = make(W, H);
  const img = out.x.createImageData(W, H);
  const d = img.data;
  const at = (x: number, y: number) => src[((Math.min(H - 1, Math.max(0, y)) * W) + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const len = Math.hypot(dx, dy, 1);
    const i = (y * W + x) * 4;
    d[i] = ((-dx / len) * 0.5 + 0.5) * 255;
    d[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
    d[i + 2] = (1 / len) * 255;
    d[i + 3] = 255;
  }
  out.x.putImageData(img, 0, 0);
  return tex(out.c, false);
}

/** Bevelled raised panel drawn into a height field (ramp from edge to plateau). */
function raised(x: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, r: number, bevel: number, base: number, top: number) {
  const steps = Math.max(4, Math.round(bevel));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = Math.round(base + (top - base) * Math.sin((t * Math.PI) / 2));
    x.fillStyle = `rgb(${v},${v},${v})`;
    const o = t * bevel;
    rr(x, X + o, Y + o, W - 2 * o, H - 2 * o, Math.max(1, r - o * 0.5));
    x.fill();
  }
}
/** A bolection moulding: a rounded ridge around an area. */
function moulding(x: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, r: number, width: number, hi: number, lo: number) {
  const steps = Math.max(4, Math.round(width));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = Math.round(lo + (hi - lo) * Math.sin(t * Math.PI));
    x.strokeStyle = `rgb(${v},${v},${v})`;
    x.lineWidth = 1.6;
    const o = t * width;
    rr(x, X + o, Y + o, W - 2 * o, H - 2 * o, Math.max(1, r - o * 0.4));
    x.stroke();
  }
}
function ovalRidge(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, width: number, hi: number, lo: number) {
  const steps = Math.max(4, Math.round(width));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = Math.round(lo + (hi - lo) * Math.sin(t * Math.PI));
    x.strokeStyle = `rgb(${v},${v},${v})`;
    x.lineWidth = 1.6;
    x.beginPath();
    x.ellipse(cx, cy, rx - t * width, ry - t * width, 0, 0, Math.PI * 2);
    x.stroke();
  }
}

/** Polished mahogany with flame figure. */
function mahogany(x: CanvasRenderingContext2D, W: number, H: number, seed: number, vertical = true) {
  const R = rng(seed);
  const g = x.createLinearGradient(0, 0, vertical ? W : 0, vertical ? 0 : H);
  g.addColorStop(0, "#3a170c");
  g.addColorStop(0.5, "#56230f");
  g.addColorStop(1, "#3a170c");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < W * 0.9; i++) {
    const p = R() * (vertical ? W : H);
    x.strokeStyle = `rgba(${R() < 0.55 ? "22,8,3" : "120,52,24"},${0.04 + R() * 0.1})`;
    x.lineWidth = 0.5 + R() * 2.4;
    x.beginPath();
    let q = p;
    for (let s = 0; s <= (vertical ? H : W); s += 24) {
      q += (R() - 0.5) * 2.2;
      const wob = Math.sin(s / 70 + i * 0.37) * 3 + Math.sin(s / 23 + i) * 0.8;
      if (vertical) (s === 0 ? x.moveTo(q + wob, s) : x.lineTo(q + wob, s));
      else (s === 0 ? x.moveTo(s, q + wob) : x.lineTo(s, q + wob));
    }
    x.stroke();
  }
  // flame figure: soft lighter chevrons
  for (let i = 0; i < 18; i++) {
    const cx = R() * W, cy = R() * H;
    const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 60 + R() * 120);
    gr.addColorStop(0, "rgba(150,70,35,.16)");
    gr.addColorStop(1, "rgba(150,70,35,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, W, H);
  }
}

/* ------------------------------------------------------------------ */
/* The grand doors                                                     */
/* ------------------------------------------------------------------ */
export async function grandDoorTextures(scale: number) {
  // Load the engraving face (self-hosted, OFL licensed) before drawing text.
  let family = "Georgia, 'Times New Roman', serif";
  try {
    const f = new FontFace("CinzelEngrave", "url(/media/fonts/Cinzel.ttf)", { weight: "400 900" });
    await f.load();
    document.fonts.add(f);
    family = "CinzelEngrave, Georgia, serif";
  } catch { /* fall back to Georgia */ }

  const L = { w: 1024, h: 1160 }; // logical units for both leaves together
  const W = Math.round(L.w * scale), H = Math.round(L.h * scale);
  const k = W / L.w;
  const hc = make(W, H);
  const h = hc.x;
  h.scale(k, k);
  h.fillStyle = "rgb(118,118,118)";
  h.fillRect(0, 0, L.w, L.h);

  const leaf = (ox: number) => {
    // stiles and rails stay flat; panels are raised and framed by mouldings
    moulding(h, ox + 26, 26, 460, 1108, 6, 14, 200, 90); // outer edge bead
    // top arched panel
    h.save();
    h.beginPath();
    h.moveTo(ox + 70, 330);
    h.lineTo(ox + 70, 150);
    h.quadraticCurveTo(ox + 256, 40, ox + 442, 150);
    h.lineTo(ox + 442, 330);
    h.closePath();
    h.clip();
    raised(h, ox + 70, 50, 372, 280, 10, 26, 96, 168);
    h.restore();
    h.strokeStyle = "rgb(70,70,70)";
    h.lineWidth = 4;
    h.beginPath();
    h.moveTo(ox + 66, 334); h.lineTo(ox + 66, 148); h.quadraticCurveTo(ox + 256, 34, ox + 446, 148); h.lineTo(ox + 446, 334); h.closePath();
    h.stroke();
    // lower panels
    raised(h, ox + 70, 800, 170, 300, 8, 22, 96, 166);
    raised(h, ox + 272, 800, 170, 300, 8, 22, 96, 166);
    moulding(h, ox + 62, 792, 186, 316, 8, 8, 200, 100);
    moulding(h, ox + 264, 792, 186, 316, 8, 8, 200, 100);
    // side panels flanking the medallion
    raised(h, ox + 70, 370, 372, 390, 10, 22, 100, 150);
  };
  leaf(0);
  leaf(512);

  // Rosettes carved in the arched panels
  const rosette = (cx: number, cy: number, R: number) => {
    for (let ring = 0; ring < 2; ring++) {
      const n = ring ? 8 : 12, rr2 = ring ? R * 0.55 : R;
      for (let p = 0; p < n; p++) {
        h.save();
        h.translate(cx, cy);
        h.rotate((p / n) * Math.PI * 2 + ring * 0.2);
        const g = h.createLinearGradient(0, 0, 0, -rr2);
        g.addColorStop(0, "rgb(230,230,230)");
        g.addColorStop(1, "rgb(150,150,150)");
        h.fillStyle = g;
        h.beginPath();
        h.ellipse(0, -rr2 * 0.55, rr2 * 0.2, rr2 * 0.48, 0, 0, Math.PI * 2);
        h.fill();
        h.restore();
      }
    }
    const g = h.createRadialGradient(cx, cy, 0, cx, cy, R * 0.22);
    g.addColorStop(0, "rgb(255,255,255)");
    g.addColorStop(1, "rgb(170,170,170)");
    h.fillStyle = g;
    h.beginPath(); h.arc(cx, cy, R * 0.22, 0, Math.PI * 2); h.fill();
  };
  rosette(256, 205, 70);
  rosette(768, 205, 70);

  // Oval medallion across the seam: recessed field, acanthus wreath, engraved name
  const cx = 512, cy = 565, rx = 300, ry = 175;
  h.fillStyle = "rgb(92,92,92)";
  h.beginPath(); h.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); h.fill();
  ovalRidge(h, cx, cy, rx + 18, ry + 18, 22, 215, 92);
  ovalRidge(h, cx, cy, rx - 16, ry - 16, 6, 170, 92);
  // wreath leaves just inside the ridge
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const lx = cx + Math.cos(a) * (rx - 36), ly = cy + Math.sin(a) * (ry - 30);
    if (Math.abs(Math.sin(a)) < 0.3) continue; // leave room for letters at the sides
    h.save();
    h.translate(lx, ly);
    h.rotate(a + Math.PI / 2 + 0.5);
    const g = h.createLinearGradient(-14, 0, 14, 0);
    g.addColorStop(0, "rgb(120,120,120)");
    g.addColorStop(0.5, "rgb(205,205,205)");
    g.addColorStop(1, "rgb(120,120,120)");
    h.fillStyle = g;
    h.beginPath(); h.ellipse(0, 0, 9, 22, 0, 0, Math.PI * 2); h.fill();
    h.restore();
  }
  // Engraved letters: cut into the wood (low in the height field)
  const letters = "CLOSET".split("");
  const fs = 96;
  h.font = `600 ${fs}px ${family}`;
  h.textAlign = "center";
  h.textBaseline = "middle";
  const gap = 78;
  const mask = make(W, H);
  mask.x.scale(k, k);
  mask.x.font = h.font;
  mask.x.textAlign = "center";
  mask.x.textBaseline = "middle";
  mask.x.fillStyle = "#fff";
  letters.forEach((ch, i) => {
    const lx = cx + (i - 2.5) * gap;
    // V-groove look: dark core with a softer shoulder
    h.fillStyle = "rgb(70,70,70)";
    h.fillText(ch, lx + 1.5, cy + 3.5);
    h.fillStyle = "rgb(40,40,40)";
    h.fillText(ch, lx, cy + 2);
    mask.x.fillText(ch, lx, cy + 2);
  });
  // fine line above and below the name
  h.strokeStyle = "rgb(60,60,60)";
  h.lineWidth = 2;
  for (const dy of [-58, 62]) { h.beginPath(); h.moveTo(cx - 200, cy + dy); h.lineTo(cx + 200, cy + dy); h.stroke(); }

  // Colour: mahogany, shaded by depth, with worn gilt only inside the engraving
  const cc = make(W, H);
  mahogany(cc.x, W, H, 21);
  const col = cc.x.getImageData(0, 0, W, H);
  const hd = h.getImageData(0, 0, W, H).data;
  const md = mask.x.getImageData(0, 0, W, H).data;
  const d = col.data;
  const R = rng(5);
  for (let i = 0; i < d.length; i += 4) {
    const v = hd[i] / 255;
    const shade = 0.55 + 0.75 * v; // recesses darker, ridges catch light
    d[i] *= shade; d[i + 1] *= shade; d[i + 2] *= shade;
    const m = md[i] / 255;
    if (m > 0.05) {
      // aged gilt: warm, slightly patchy, blended with the wood beneath
      const wear = 0.7 + R() * 0.3;
      d[i] = d[i] * (1 - m * 0.8) + 176 * m * 0.8 * wear;
      d[i + 1] = d[i + 1] * (1 - m * 0.8) + 132 * m * 0.8 * wear;
      d[i + 2] = d[i + 2] * (1 - m * 0.8) + 64 * m * 0.8 * wear;
    }
  }
  cc.x.putImageData(col, 0, 0);

  // Roughness: polish on the ridges, duller in the grooves and on the gilt
  const rc = make(W, H);
  const rimg = rc.x.createImageData(W, H);
  for (let i = 0; i < d.length; i += 4) {
    const v = hd[i] / 255;
    const m = md[i] / 255;
    const r = Math.min(255, (0.48 - v * 0.22 + m * 0.1) * 255);
    rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = r;
    rimg.data[i + 3] = 255;
  }
  rc.x.putImageData(rimg, 0, 0);

  return { map: tex(cc.c), normal: normalFromHeight(hc.c, 7), rough: tex(rc.c, false), aspect: L.w / L.h };
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */
export function limestone() {
  const S = 512;
  const { c, x } = make(S, S);
  const R = rng(2);
  x.fillStyle = "#cdbfa6";
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${R() < 0.5 ? "90,80,60" : "245,238,225"},${R() * 0.06})`; x.fillRect(R() * S, R() * S, 2 + R() * 6, 2 + R() * 6); }
  // ashlar joints
  x.strokeStyle = "rgba(70,60,45,.45)";
  x.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    x.beginPath(); x.moveTo(0, y); x.lineTo(S, y); x.stroke();
    for (let col = 0; col < 2; col++) { const xx = col * 256 + (row % 2) * 128; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 128); x.stroke(); }
  }
  return tex(c, true, [2, 2]);
}

export function checkerMarble() {
  const S = 512;
  const { c, x } = make(S, S);
  const R = rng(9);
  const n = 4, s = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    x.fillStyle = (i + j) % 2 ? "#1c1a1a" : "#ebe6dc";
    x.fillRect(i * s, j * s, s, s);
  }
  for (let i = 0; i < 60; i++) {
    x.strokeStyle = `rgba(150,140,130,${0.08 + R() * 0.18})`;
    x.lineWidth = 0.6 + R() * 1.6;
    x.beginPath();
    let px = R() * S, py = R() * S;
    x.moveTo(px, py);
    for (let j = 0; j < 10; j++) { px += (R() - 0.3) * 50; py += (R() - 0.5) * 50; x.lineTo(px, py); }
    x.stroke();
  }
  x.strokeStyle = "rgba(0,0,0,.35)";
  x.lineWidth = 1.5;
  for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, S); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(S, i * s); x.stroke(); }
  return tex(c, true, [3, 3]);
}

export function darkPlanks() {
  const W = 512, H = 1024;
  const { c, x } = make(W, H);
  const R = rng(4);
  const pw = 64;
  for (let i = 0; i < W / pw; i++) {
    let y = -R() * 400;
    while (y < H) {
      const len = 300 + R() * 400;
      const t = 30 + R() * 22;
      x.fillStyle = `rgb(${t + 14},${t * 0.62},${t * 0.4})`;
      x.fillRect(i * pw, y, pw - 2, len - 2);
      for (let g = 0; g < 14; g++) {
        x.strokeStyle = `rgba(0,0,0,${0.08 + R() * 0.15})`;
        x.lineWidth = 0.6 + R();
        const gx = i * pw + R() * pw;
        x.beginPath(); x.moveTo(gx, y); x.bezierCurveTo(gx + 4, y + len / 3, gx - 4, y + (2 * len) / 3, gx + R() * 4, y + len); x.stroke();
      }
      y += len;
    }
  }
  return tex(c, true, [5, 5]);
}

/** Walnut wall panelling: rows of raised panels (colour + normal). */
export function wallPanels() {
  const W = 512, H = 512;
  const hc = make(W, H);
  hc.x.fillStyle = "rgb(118,118,118)";
  hc.x.fillRect(0, 0, W, H);
  raised(hc.x, 30, 30, W - 60, H - 60, 6, 22, 95, 160);
  moulding(hc.x, 22, 22, W - 44, H - 44, 6, 8, 200, 100);
  const cc = make(W, H);
  mahogany(cc.x, W, H, 33);
  const col = cc.x.getImageData(0, 0, W, H);
  const hd = hc.x.getImageData(0, 0, W, H).data;
  for (let i = 0; i < col.data.length; i += 4) { const s = 0.42 + 0.6 * (hd[i] / 255); col.data[i] *= s; col.data[i + 1] *= s; col.data[i + 2] *= s; }
  cc.x.putImageData(col, 0, 0);
  const map = tex(cc.c, true, [6, 2]);
  const normal = normalFromHeight(hc.c, 6);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(6, 2);
  return { map, normal };
}

/** Carved frieze for cabinet cornices (repeating acanthus scroll). */
export function frieze() {
  const W = 512, H = 96;
  const hc = make(W, H);
  const h = hc.x;
  h.fillStyle = "rgb(110,110,110)";
  h.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) {
    const ox = i * 128;
    h.strokeStyle = "rgb(220,220,220)";
    h.lineWidth = 7;
    h.beginPath();
    h.arc(ox + 64, 48, 26, Math.PI * 0.2, Math.PI * 1.8);
    h.stroke();
    for (let l = 0; l < 6; l++) {
      h.save(); h.translate(ox + 64 + Math.cos(l) * 34, 48 + Math.sin(l * 1.7) * 18); h.rotate(l);
      h.fillStyle = "rgb(200,200,200)"; h.beginPath(); h.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2); h.fill(); h.restore();
    }
  }
  h.fillStyle = "rgb(210,210,210)"; h.fillRect(0, 4, W, 6); h.fillRect(0, H - 10, W, 6);
  const cc = make(W, H);
  mahogany(cc.x, W, H, 44, false);
  const col = cc.x.getImageData(0, 0, W, H);
  const hd = h.getImageData(0, 0, W, H).data;
  for (let i = 0; i < col.data.length; i += 4) { const s = 0.4 + 0.65 * (hd[i] / 255); col.data[i] *= s; col.data[i + 1] *= s; col.data[i + 2] *= s; }
  cc.x.putImageData(col, 0, 0);
  const map = tex(cc.c, true, [3, 1]);
  const normal = normalFromHeight(hc.c, 5);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(3, 1);
  return { map, normal };
}

/** Drawer front with a fielded panel. */
export function drawerFront() {
  const W = 256, H = 128;
  const hc = make(W, H);
  hc.x.fillStyle = "rgb(118,118,118)";
  hc.x.fillRect(0, 0, W, H);
  raised(hc.x, 14, 12, W - 28, H - 24, 4, 12, 95, 160);
  const cc = make(W, H);
  mahogany(cc.x, W, H, 55, false);
  const col = cc.x.getImageData(0, 0, W, H);
  const hd = hc.x.getImageData(0, 0, W, H).data;
  for (let i = 0; i < col.data.length; i += 4) { const s = 0.5 + 0.6 * (hd[i] / 255); col.data[i] *= s; col.data[i + 1] *= s; col.data[i + 2] *= s; }
  cc.x.putImageData(col, 0, 0);
  return { map: tex(cc.c), normal: normalFromHeight(hc.c, 5) };
}

export function mahoganyPlain(seed = 7) {
  const { c, x } = make(256, 512);
  mahogany(x, 256, 512, seed);
  return tex(c, true, [1, 1]);
}

/* ------------------------------------------------------------------ */
/* Garments painted as shaded cut-outs (alpha)                          */
/* ------------------------------------------------------------------ */
type Weave = "plain" | "oxford" | "check" | "stripe" | "denim" | "linen";

function weave(x: CanvasRenderingContext2D, W: number, H: number, kind: Weave, base: string, seed: number) {
  const R = rng(seed);
  x.fillStyle = base;
  x.fillRect(0, 0, W, H);
  if (kind === "check") {
    x.globalAlpha = 0.22; x.fillStyle = "#ffffff";
    for (let i = 0; i < W; i += 22) x.fillRect(i, 0, 7, H);
    for (let i = 0; i < H; i += 22) x.fillRect(0, i, W, 7);
    x.globalAlpha = 1;
  } else if (kind === "stripe") {
    x.globalAlpha = 0.35; x.fillStyle = "#ffffff";
    for (let i = 0; i < W; i += 9) x.fillRect(i, 0, 2, H);
    x.globalAlpha = 1;
  } else if (kind === "denim") {
    x.strokeStyle = "rgba(255,255,255,.10)"; x.lineWidth = 1;
    for (let i = -H; i < W; i += 3) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${R() * 0.08})`; x.fillRect(R() * W, R() * H, 1 + R() * 3, 6 + R() * 20); }
  }
  // fine weave noise
  for (let i = 0; i < W * H * 0.04; i++) { x.fillStyle = `rgba(${R() < 0.5 ? "0,0,0" : "255,255,255"},${R() * (kind === "linen" ? 0.1 : 0.05)})`; x.fillRect(R() * W, R() * H, 1, kind === "linen" ? 3 : 1); }
}

/** Front view of a shirt on a hanger, shaded for drape. Returns an alpha texture. */
export function shirtCutout(base: string, kind: Weave, seed: number) {
  const W = 256, H = 340;
  const { c, x } = make(W, H);
  const shape = () => {
    x.beginPath();
    x.moveTo(98, 18); x.quadraticCurveTo(128, 30, 158, 18); // collar back
    x.lineTo(206, 36); x.quadraticCurveTo(222, 44, 224, 66); // shoulder
    x.lineTo(238, 230); x.lineTo(214, 236); x.lineTo(200, 96); // sleeve
    x.lineTo(196, 318); x.quadraticCurveTo(128, 334, 60, 318); // hem
    x.lineTo(56, 96); x.lineTo(42, 236); x.lineTo(18, 230); // sleeve
    x.lineTo(32, 66); x.quadraticCurveTo(34, 44, 50, 36);
    x.closePath();
  };
  x.save(); shape(); x.clip();
  weave(x, W, H, kind, base, seed);
  // drape shading: side falloff, sleeve seams, folds
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(0.22, "rgba(0,0,0,.08)"); g.addColorStop(0.5, "rgba(255,255,255,.08)"); g.addColorStop(0.78, "rgba(0,0,0,.08)"); g.addColorStop(1, "rgba(0,0,0,.45)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const v = x.createLinearGradient(0, 0, 0, H);
  v.addColorStop(0, "rgba(255,255,255,.08)"); v.addColorStop(1, "rgba(0,0,0,.22)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 2;
  for (const sx of [56, 200]) { x.beginPath(); x.moveTo(sx, 96); x.lineTo(sx === 56 ? 32 : 224, 66); x.stroke(); }
  for (let i = 0; i < 5; i++) { x.strokeStyle = `rgba(0,0,0,${0.06 + i * 0.01})`; x.lineWidth = 6; x.beginPath(); x.moveTo(80 + i * 22, 140); x.quadraticCurveTo(76 + i * 24, 230, 84 + i * 22, 316); x.stroke(); }
  // placket + buttons
  x.fillStyle = "rgba(0,0,0,.10)"; x.fillRect(122, 40, 12, 280);
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1; x.beginPath(); x.moveTo(122, 40); x.lineTo(122, 320); x.moveTo(134, 40); x.lineTo(134, 320); x.stroke();
  for (let b = 0; b < 7; b++) { x.fillStyle = "#f4f1ea"; x.beginPath(); x.arc(128, 62 + b * 38, 3.4, 0, Math.PI * 2); x.fill(); x.strokeStyle = "rgba(0,0,0,.3)"; x.stroke(); }
  // chest pocket
  x.strokeStyle = "rgba(0,0,0,.22)"; x.lineWidth = 1.5; x.strokeRect(150, 96, 30, 34);
  x.restore();
  // collar on top
  x.fillStyle = base;
  x.beginPath(); x.moveTo(100, 16); x.lineTo(128, 52); x.lineTo(112, 60); x.lineTo(88, 26); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(156, 16); x.lineTo(128, 52); x.lineTo(144, 60); x.lineTo(168, 26); x.closePath(); x.fill();
  x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(100, 16); x.lineTo(128, 52); x.lineTo(156, 16); x.stroke();
  return tex(c);
}

export function trouserCutout(base: string, kind: Weave, seed: number) {
  const W = 192, H = 420;
  const { c, x } = make(W, H);
  const shape = () => {
    x.beginPath();
    x.moveTo(30, 10); x.lineTo(162, 10); x.lineTo(172, 412); x.lineTo(104, 412); x.lineTo(96, 120);
    x.lineTo(88, 412); x.lineTo(20, 412); x.closePath();
  };
  x.save(); shape(); x.clip();
  weave(x, W, H, kind, base, seed);
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "rgba(0,0,0,.42)"); g.addColorStop(0.3, "rgba(255,255,255,.06)"); g.addColorStop(0.5, "rgba(0,0,0,.35)"); g.addColorStop(0.7, "rgba(255,255,255,.06)"); g.addColorStop(1, "rgba(0,0,0,.42)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // pressed creases and waistband
  x.strokeStyle = "rgba(255,255,255,.12)"; x.lineWidth = 2;
  for (const cx2 of [55, 137]) { x.beginPath(); x.moveTo(cx2, 40); x.lineTo(cx2 + (cx2 < 96 ? -2 : 2), 410); x.stroke(); }
  x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(30, 10, 132, 18);
  for (const bx of [44, 96, 148]) { x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(bx - 3, 8, 6, 24); }
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(40, 34); x.quadraticCurveTo(52, 70, 40, 92); x.moveTo(152, 34); x.quadraticCurveTo(140, 70, 152, 92); x.stroke();
  if (kind === "denim") { x.strokeStyle = "rgba(220,170,90,.6)"; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(96, 30); x.lineTo(96, 118); x.stroke(); x.setLineDash([]); }
  x.restore();
  return tex(c);
}

/** Folded garment stack front face (shirts, jeans, knitwear). */
export function foldedFront(colors: string[], kind: Weave, seed: number) {
  const W = 256, H = 160;
  const { c, x } = make(W, H);
  const n = colors.length, lh = H / n;
  colors.forEach((col, i) => {
    x.save();
    x.beginPath(); rr(x, 6, i * lh + 1, W - 12, lh - 2, lh * 0.4); x.clip();
    weave(x, W, H, kind, col, seed + i);
    const g = x.createLinearGradient(0, i * lh, 0, (i + 1) * lh);
    g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.45)");
    x.fillStyle = g; x.fillRect(0, i * lh, W, lh);
    x.restore();
  });
  return tex(c);
}

export type ShoeKind = "oxford" | "loafer" | "boot" | "sneaker" | "monk";
export function shoeCutout(kind: ShoeKind, base: string, seed: number) {
  const W = 320, H = 150;
  const { c, x } = make(W, H);
  const R = rng(seed);
  const top = kind === "boot" ? 10 : kind === "sneaker" ? 46 : 60;
  // upper
  x.beginPath();
  x.moveTo(24, 118);
  x.lineTo(24, top + 20);
  x.quadraticCurveTo(26, top, 60, top);
  x.lineTo(kind === "boot" ? 120 : 140, top + (kind === "boot" ? 4 : 2));
  x.quadraticCurveTo(200, kind === "boot" ? 70 : 60, 250, 80);
  x.quadraticCurveTo(300, 92, 304, 118);
  x.closePath();
  const g = x.createLinearGradient(0, top, 0, 120);
  g.addColorStop(0, base);
  g.addColorStop(1, shade(base, -0.45));
  x.fillStyle = g;
  x.fill();
  // leather highlight along toe
  const hl = x.createRadialGradient(262, 88, 2, 262, 88, 60);
  hl.addColorStop(0, `rgba(255,255,255,${kind === "oxford" || kind === "monk" ? 0.42 : 0.18})`);
  hl.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = hl; x.fill();
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${R() * 0.05})`; x.fillRect(24 + R() * 280, top + R() * (118 - top), 2, 2); }
  // details
  x.strokeStyle = "rgba(0,0,0,.45)"; x.lineWidth = 1.5;
  if (kind === "oxford") { x.beginPath(); x.moveTo(150, 66); x.quadraticCurveTo(170, 100, 150, 116); x.stroke(); for (let l = 0; l < 4; l++) { x.strokeStyle = "rgba(240,230,210,.6)"; x.beginPath(); x.moveTo(150 + l * 10, 66 + l * 3); x.lineTo(170 + l * 8, 64 + l * 3); x.stroke(); } }
  if (kind === "loafer") { x.beginPath(); x.ellipse(220, 78, 40, 9, 0.12, 0, Math.PI * 2); x.stroke(); x.fillStyle = "rgba(0,0,0,.25)"; x.fillRect(190, 76, 30, 4); }
  if (kind === "monk") { x.fillStyle = "#c8a24a"; x.fillRect(150, 70, 14, 10); x.fillStyle = "rgba(0,0,0,.4)"; x.fillRect(120, 72, 60, 6); }
  if (kind === "boot") { x.beginPath(); x.moveTo(60, 14); x.lineTo(62, 110); x.stroke(); x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(24, 40, 36, 8); }
  if (kind === "sneaker") { x.strokeStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.moveTo(80, 70); x.quadraticCurveTo(160, 120, 260, 96); x.stroke(); }
  // sole and heel
  x.fillStyle = kind === "sneaker" ? "#f2f0ea" : "#1e140e";
  x.beginPath(); x.moveTo(20, 116); x.lineTo(306, 116); x.quadraticCurveTo(312, 128, 296, 132); x.lineTo(20, 132); x.closePath(); x.fill();
  x.fillStyle = kind === "sneaker" ? "#e6e2d8" : "#140d09";
  x.fillRect(20, 126, kind === "sneaker" ? 286 : 62, kind === "sneaker" ? 6 : 16);
  return tex(c);
}

export function tieRoll(base: string, seed: number) {
  const S = 128;
  const { c, x } = make(S, S);
  const R = rng(seed);
  const g = x.createRadialGradient(S / 2 - 10, S / 2 - 14, 4, S / 2, S / 2, S / 2);
  g.addColorStop(0, shade(base, 0.35));
  g.addColorStop(0.7, base);
  g.addColorStop(1, shade(base, -0.5));
  x.fillStyle = g;
  x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 3, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2;
  x.beginPath();
  for (let a = 0; a < Math.PI * 9; a += 0.1) { const r = 6 + a * 2; x.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); }
  x.stroke();
  if (R() < 0.6) { x.fillStyle = "rgba(255,255,255,.25)"; for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 56; x.fillRect(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, 3, 3); } }
  return tex(c);
}

export function watchFace(metal: string, dial: string) {
  const S = 128;
  const { c, x } = make(S, S);
  const m = x.createLinearGradient(0, 0, S, S);
  m.addColorStop(0, shade(metal, 0.4)); m.addColorStop(0.5, metal); m.addColorStop(1, shade(metal, -0.4));
  x.fillStyle = m; x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.fill();
  x.fillStyle = dial; x.beginPath(); x.arc(64, 64, 46, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38); x.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.stroke(); }
  x.lineWidth = 3; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 34); x.moveTo(64, 64); x.lineTo(86, 70); x.stroke();
  const gl = x.createLinearGradient(20, 20, 100, 100); gl.addColorStop(0, "rgba(255,255,255,.35)"); gl.addColorStop(0.4, "rgba(255,255,255,0)");
  x.fillStyle = gl; x.beginPath(); x.arc(64, 64, 46, 0, Math.PI * 2); x.fill();
  return tex(c);
}

export function sunglassesCutout(frame: string) {
  const W = 256, H = 96;
  const { c, x } = make(W, H);
  x.fillStyle = frame;
  rr(x, 18, 20, 96, 56, 22); x.fill();
  rr(x, 142, 20, 96, 56, 22); x.fill();
  x.fillRect(110, 30, 36, 8);
  const lens = (X: number) => { const g = x.createLinearGradient(X, 26, X + 84, 70); g.addColorStop(0, "#3a3f44"); g.addColorStop(0.5, "#0b0d10"); g.addColorStop(1, "#202428"); x.fillStyle = g; rr(x, X, 26, 84, 44, 18); x.fill(); };
  lens(24); lens(148);
  x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.ellipse(52, 38, 16, 5, -0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(176, 38, 16, 5, -0.4, 0, Math.PI * 2); x.fill();
  return tex(c);
}

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
