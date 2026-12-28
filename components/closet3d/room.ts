import * as THREE from "three";
import { doorTextures, fabric, herringbone, marble, rug } from "./textures";

/*
 * Layout (metres). The front wall with the double doors sits at z = 0, facing +z.
 * The closet is behind it: x from -5 to 5, z from -10 to 0, 3.4 m high.
 * Corners as seen from the doors: back-left shirts, back-right trousers,
 * front-left accessories, front-right shoes. Centre of the room: (0, -5).
 */
export const ROOM = { w: 10, d: 10, h: 3.4, center: new THREE.Vector3(0, 0, -5), doorW: 2.4, doorH: 2.9 };

const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...extra });

function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/* ---------------------------- Outside the doors --------------------------- */
export function buildEntrance(hi: boolean) {
  const g = new THREE.Group();
  const fade: THREE.Material[] = []; // materials faded out for the overhead reveal
  const plaster = std("#e8dccb", { roughness: 0.95 });
  fade.push(plaster);
  const { doorW, doorH, h } = ROOM;
  const side = (ROOM.w - doorW) / 2;
  // Front wall face (outside) built around the doorway
  g.add(box(side, h, 0.25, plaster, -(doorW / 2 + side / 2), h / 2, 0.12));
  g.add(box(side, h, 0.25, plaster, doorW / 2 + side / 2, h / 2, 0.12));
  g.add(box(doorW, h - doorH, 0.25, plaster, 0, doorH + (h - doorH) / 2, 0.12));
  // Carved architrave
  const trim = std("#3b2213", { roughness: 0.5 });
  fade.push(trim);
  g.add(box(0.18, doorH + 0.18, 0.12, trim, -doorW / 2 - 0.09, (doorH + 0.18) / 2, 0.3));
  g.add(box(0.18, doorH + 0.18, 0.12, trim, doorW / 2 + 0.09, (doorH + 0.18) / 2, 0.3));
  g.add(box(doorW + 0.54, 0.22, 0.16, trim, 0, doorH + 0.15, 0.3));
  // Marble landing outside
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), std("#ffffff", { map: marble(), roughness: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 4);
  g.add(floor);
  fade.push(floor.material as THREE.Material);
  // Wall sconces
  const brass = std("#c9a24a", { metalness: 0.8, roughness: 0.3 });
  const glow = new THREE.MeshBasicMaterial({ color: "#fff1d0", toneMapped: false });
  fade.push(brass);
  for (const s of [-1, 1]) {
    g.add(box(0.12, 0.3, 0.1, brass, s * 1.8, 2.1, 0.3));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), glow);
    bulb.position.set(s * 1.8, 2.32, 0.36);
    g.add(bulb);
    const l = new THREE.PointLight("#ffcf88", 6, 6, 1.6);
    l.position.set(s * 1.8, 2.4, 0.7);
    g.add(l);
  }

  // Double doors, hinged at the outer edges, meeting in the middle
  const t = doorTextures(hi ? 2 : 1);
  const doorMat = (half: 0 | 1) => {
    const map = t.map.clone();
    const bump = t.bump.clone();
    for (const x of [map, bump]) { x.repeat.set(0.5, 1); x.offset.set(half * 0.5, 0); x.needsUpdate = true; }
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 6, roughness: 0.55, metalness: 0.05 });
    fade.push(m);
    return m;
  };
  const edge = std("#3b2213");
  fade.push(edge);
  const leaf = (half: 0 | 1) => {
    const w = doorW / 2;
    const mats = [edge, edge, edge, edge, doorMat(half), edge];
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, doorH, 0.08), mats);
    const pivot = new THREE.Group();
    pivot.position.set(half ? doorW / 2 : -doorW / 2, 0, 0.18);
    m.position.set(half ? -w / 2 : w / 2, doorH / 2, 0);
    pivot.add(m);
    // Brass pull handle near the seam
    const handle = box(0.04, 0.36, 0.05, brass, half ? -w + 0.08 : w - 0.08, doorH * 0.36, 0.07);
    pivot.add(handle);
    return pivot;
  };
  const left = leaf(0);
  const right = leaf(1);
  g.add(left, right);

  return {
    group: g,
    /** 0 closed, 1 fully open (swinging inwards). */
    setOpen(v: number) {
      const a = v * 1.72;
      left.rotation.y = a;
      right.rotation.y = -a;
    },
    /** fade the outside for the dollhouse view */
    setOpacity(o: number) {
      for (const m of fade) { m.transparent = o < 1; m.opacity = o; m.depthWrite = o > 0.5; }
      g.visible = o > 0.02;
    },
  };
}

/* ------------------------------- The closet ------------------------------- */
export function buildRoom(hi: boolean) {
  const g = new THREE.Group();
  const { w, d, h } = ROOM;
  const cz = -d / 2;
  // Inward-facing planes: from outside they vanish, giving a cutaway view from above.
  const wallMat = std("#efe4d6", { roughness: 0.9 });
  const plane = (pw: number, ph: number, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    g.add(m);
    return m;
  };
  const floorTex = herringbone();
  plane(w, d, std("#ffffff", { map: floorTex, roughness: 0.45 }), [0, 0, cz], [-Math.PI / 2, 0, 0]);
  plane(w, h, wallMat, [0, h / 2, -d], [0, 0, 0]); // back wall
  plane(d, h, wallMat, [-w / 2, h / 2, cz], [0, Math.PI / 2, 0]); // left wall
  plane(d, h, wallMat, [w / 2, h / 2, cz], [0, -Math.PI / 2, 0]); // right wall
  plane(w, h, wallMat, [0, h / 2, -0.01], [0, Math.PI, 0]); // inside of front wall
  plane(w, d, std("#f7efe6"), [0, h, cz], [Math.PI / 2, 0, 0]); // ceiling (seen only from below)
  // Skirting so walls meet the floor cleanly
  const skirt = std("#3b2213");
  g.add(box(w, 0.12, 0.03, skirt, 0, 0.06, -d + 0.02));
  g.add(box(0.03, 0.12, d, skirt, -w / 2 + 0.02, 0.06, cz));
  g.add(box(0.03, 0.12, d, skirt, w / 2 - 0.02, 0.06, cz));
  // Round rug under the hologram ring
  const r = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), new THREE.MeshStandardMaterial({ map: rug(), roughness: 1 }));
  r.rotation.x = -Math.PI / 2;
  r.position.set(0, 0.005, cz);
  g.add(r);

  // Lighting: warm ambient plus a light in each corner
  g.add(new THREE.HemisphereLight("#fff1dd", "#3a2a20", 0.9));
  const ceil = new THREE.PointLight("#ffe7c2", 14, 14, 1.4);
  ceil.position.set(0, 3.1, cz);
  g.add(ceil);

  const corners: { kind: Kind; x: number; z: number; label: string }[] = [
    { kind: "shirts", x: -3.55, z: -8.55, label: "Shirts & tops" },
    { kind: "pants", x: 3.55, z: -8.55, label: "Trousers & jeans" },
    { kind: "accessories", x: -3.55, z: -1.45, label: "Accessories" },
    { kind: "shoes", x: 3.55, z: -1.45, label: "Shoes" },
  ];
  const anchors: { label: string; pos: THREE.Vector3 }[] = [];
  for (const c of corners) {
    const u = unit(c.kind, hi);
    u.position.set(c.x, 0, c.z);
    u.rotation.y = Math.atan2(0 - c.x, cz - c.z);
    g.add(u);
    const l = new THREE.PointLight("#ffd9a0", 5, 4.5, 1.5);
    l.position.set(c.x * 0.8, 2.6, cz + (c.z - cz) * 0.8);
    g.add(l);
    anchors.push({ label: c.label, pos: new THREE.Vector3(c.x * 0.92, 2.95, cz + (c.z - cz) * 0.92) });
  }
  return { group: g, anchors };
}

type Kind = "shirts" | "pants" | "accessories" | "shoes";

const shirtColors = ["#f4f2ee", "#9cc3e6", "#1f2b4a", "#c94a3b", "#e8d7b5", "#5d6a3a", "#2b2b2b", "#d9a24a", "#7d9cc4"];
const pantColors = ["#1f2b4a", "#3a3d42", "#d5c3a1", "#7d9cc4", "#22252a", "#efe6d2", "#5a5e63"];

/** A wooden corner unit, 2.9 m wide, with its contents. Faces +z before rotation. */
function unit(kind: Kind, hi: boolean) {
  const g = new THREE.Group();
  const wood = std("#5a3420", { roughness: 0.55 });
  const inner = std("#e9dcc8", { roughness: 0.85 });
  const W = 2.9, H = 2.7, D = 0.62;
  g.add(box(W, H, 0.04, inner, 0, H / 2, -D / 2)); // back
  g.add(box(0.05, H, D, wood, -W / 2, H / 2, 0)); // sides
  g.add(box(0.05, H, D, wood, W / 2, H / 2, 0));
  g.add(box(W + 0.05, 0.06, D + 0.02, wood, 0, H, 0)); // top
  g.add(box(W + 0.05, 0.12, D, wood, 0, 0.06, 0)); // plinth
  const led = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: "#fff1d0", toneMapped: false }));
  led.position.set(0, H - 0.06, D / 2 - 0.04);
  g.add(led);
  const metal = std("#c9a24a", { metalness: 0.8, roughness: 0.3 });

  if (kind === "shirts") {
    g.add(rail(W, 2.25, metal));
    shirtColors.forEach((c, i) => {
      const s = shirt(c, i === 7 ? "cheetah" : i === 4 ? "check" : "solid", i);
      s.position.set(-W / 2 + 0.25 + i * 0.3, 2.2, 0.02);
      s.rotation.y = 1.05;
      g.add(s);
    });
    // folded tees on a low shelf
    g.add(box(W - 0.1, 0.03, D - 0.06, wood, 0, 0.7, 0));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++)
      g.add(box(0.34, 0.06, 0.3, std(shirtColors[(i + j * 2) % shirtColors.length]), -1.1 + i * 0.44, 0.75 + j * 0.065, 0.05));
  }
  if (kind === "pants") {
    g.add(rail(W, 2.25, metal));
    pantColors.forEach((c, i) => {
      const p = trousers(c, i === 3 ? "denim" : "solid", i);
      p.position.set(-W / 2 + 0.3 + i * 0.37, 2.2, 0.02);
      p.rotation.y = 1.05;
      g.add(p);
    });
    g.add(box(W - 0.1, 0.03, D - 0.06, wood, 0, 0.62, 0));
    const denims = ["#2f4a72", "#4a6a96", "#7d9cc4", "#1b2a44", "#5b5f66"];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++)
      g.add(box(0.42, 0.07, 0.32, std(denims[(i + j) % denims.length], { map: fabric("denim", denims[(i + j) % denims.length]) }), -1.12 + i * 0.56, 0.68 + j * 0.075, 0.05));
  }
  if (kind === "accessories") {
    // shelves
    for (const y of [0.95, 1.7, 2.3]) g.add(box(W - 0.1, 0.03, D - 0.06, wood, 0, y, 0));
    // top shelf: caps and hats
    const hats = ["#151515", "#4d5a2c", "#b08a5a", "#a8502a", "#1b1b1b", "#1f2b4a"];
    hats.forEach((c, i) => g.add(at(hat(c, i % 3), -1.15 + i * 0.46, 2.33, 0.05)));
    // middle: tie rack and scarves
    const ties = ["#7a1f2e", "#1f2b4a", "#2f5d3a", "#c9a24a", "#5a1f5e", "#b33a3a", "#2b2b2b", "#406080"];
    ties.forEach((c, i) => g.add(at(tie(c), -1.25 + i * 0.12, 1.66, 0.12)));
    const scarves = ["#d8b15c", "#9a2b2b", "#e8d7b5", "#3a5a7a"];
    scarves.forEach((c, i) => {
      const sc = box(0.16, 0.6, 0.02, std(c, { map: fabric(i % 2 ? "stripe" : "check", c, "#ffffff", i) }), 0.35 + i * 0.26, 1.36, 0.12);
      g.add(sc);
    });
    // open drawer with watches, handkerchiefs on the side
    const drawer = new THREE.Group();
    drawer.position.set(-0.55, 0.78, 0.18);
    drawer.add(box(1.3, 0.14, 0.5, wood, 0, 0, 0));
    drawer.add(box(1.22, 0.02, 0.42, std("#3b0f1c", { roughness: 1 }), 0, 0.075, 0)); // velvet
    const watchCols = ["#c3c8ce", "#d4af37", "#8a5a32", "#1b1b1b", "#c3c8ce", "#6b6b4e"];
    watchCols.forEach((c, i) => drawer.add(at(watch(c), -0.5 + (i % 3) * 0.5, 0.1, -0.1 + Math.floor(i / 3) * 0.2)));
    g.add(drawer);
    for (let i = 0; i < 5; i++) g.add(box(0.22, 0.02, 0.22, std(["#ffffff", "#9cc3e6", "#e8d7b5", "#c94a3b", "#ffffff"][i]), 0.75, 0.99 + i * 0.022, 0.05));
    // a few drawer fronts below
    // closed drawer fronts below the open one, with brass pulls
    for (let i = 0; i < 2; i++) {
      g.add(box(W - 0.2, 0.24, 0.04, wood, 0, 0.2 + i * 0.27, D / 2 - 0.02));
      g.add(box(0.2, 0.025, 0.03, metal, 0, 0.2 + i * 0.27, D / 2 + 0.01));
    }
  }
  if (kind === "shoes") {
    const types: ShoeType[] = ["sneaker", "oxford", "boot", "loafer"];
    const colors = [["#f2f2f2", "#e9e4d8", "#b5b9bd", "#1a1a1a"], ["#5b3720", "#1b1b1b", "#6b4a2f", "#8a5a32"], ["#9b6a3c", "#2b2b2b", "#5b3720", "#6b6b4e"], ["#6b4a2f", "#1f2b4a", "#b8892f", "#3a3d42"]];
    for (let tier = 0; tier < 4; tier++) {
      const y = 0.28 + tier * 0.55;
      const shelf = box(W - 0.1, 0.03, D - 0.06, wood, 0, y, 0);
      shelf.rotation.x = 0.18;
      g.add(shelf);
      for (let i = 0; i < 4; i++) {
        const pair = shoePair(types[(tier + i) % 4], colors[tier][i]);
        pair.position.set(-1.05 + i * 0.7, y + 0.04, 0.02);
        pair.rotation.x = 0.18;
        g.add(pair);
      }
    }
  }
  void hi;
  return g;
}

function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number) {
  o.position.set(x, y, z);
  return o;
}

function rail(W: number, y: number, mat: THREE.Material) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, W - 0.1, 12), mat);
  r.rotation.z = Math.PI / 2;
  r.position.set(0, y + 0.08, 0);
  return r;
}

function hanger() {
  const g = new THREE.Group();
  const m = std("#3b2213");
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), m);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 12, Math.PI * 1.3), std("#c9a24a", { metalness: 0.8, roughness: 0.3 }));
  hook.position.y = 0.06;
  g.add(hook);
  return g;
}

function shirt(color: string, pattern: "solid" | "cheetah" | "check", seed: number) {
  const s = new THREE.Shape();
  s.moveTo(-0.2, 0);
  s.lineTo(-0.38, -0.2);
  s.lineTo(-0.32, -0.27);
  s.lineTo(-0.2, -0.17);
  s.lineTo(-0.19, -0.72);
  s.lineTo(0.19, -0.72);
  s.lineTo(0.2, -0.17);
  s.lineTo(0.32, -0.27);
  s.lineTo(0.38, -0.2);
  s.lineTo(0.2, 0);
  s.quadraticCurveTo(0, -0.06, -0.2, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  geo.translate(0, 0, -0.025);
  const map = pattern === "solid" ? undefined : fabric(pattern, color, pattern === "cheetah" ? "#2b1a0e" : "#ffffff", seed);
  if (map) map.repeat.set(4, 4);
  const mesh = new THREE.Mesh(geo, std(pattern === "solid" ? color : "#ffffff", { map, roughness: 0.9 }));
  const g = new THREE.Group();
  g.add(mesh);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 16, Math.PI), std(color));
  collar.rotation.z = Math.PI;
  collar.position.set(0, -0.01, 0.03);
  g.add(collar);
  const h = hanger();
  h.position.y = 0.01;
  g.add(h);
  return g;
}

function trousers(color: string, pattern: "solid" | "denim", seed: number) {
  const s = new THREE.Shape();
  s.moveTo(-0.17, 0);
  s.lineTo(0.17, 0);
  s.lineTo(0.19, -0.95);
  s.lineTo(0.04, -0.95);
  s.lineTo(0, -0.28);
  s.lineTo(-0.04, -0.95);
  s.lineTo(-0.19, -0.95);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
  geo.translate(0, 0, -0.025);
  const map = pattern === "denim" ? fabric("denim", color, "#fff", seed) : undefined;
  if (map) map.repeat.set(3, 6);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, std(map ? "#ffffff" : color, { map, roughness: 0.9 })));
  g.add(box(0.36, 0.05, 0.07, std("#3b2213"), 0, -0.01, 0)); // waistband clip
  const h = hanger();
  h.position.y = 0.03;
  g.add(h);
  return g;
}

function hat(color: string, kind: number) {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.85 });
  if (kind === 0) { // cap
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m);
    const brim = box(0.14, 0.01, 0.14, m, 0, 0.005, 0.13);
    g.add(crown, brim);
  } else if (kind === 1) { // fedora
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.12, 20), m);
    crown.position.y = 0.06;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.01, 24), m);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.025, 20), std("#1a1020"));
    band.position.y = 0.02;
    g.add(crown, brim, band);
  } else { // beanie
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), m);
    b.scale.y = 1.2;
    g.add(b);
  }
  return g;
}

function tie(color: string) {
  const s = new THREE.Shape();
  s.moveTo(-0.02, 0); s.lineTo(0.02, 0); s.lineTo(0.035, -0.5); s.lineTo(0, -0.55); s.lineTo(-0.035, -0.5); s.closePath();
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }), std(color, { roughness: 0.4 }));
}

function watch(color: string) {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), std(color === "#c3c8ce" || color === "#d4af37" ? color : "#3b2213", { metalness: 0.5, roughness: 0.4 }));
  band.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 24), std(color, { metalness: 0.9, roughness: 0.2 }));
  face.position.set(0, 0.012, 0.06);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.016, 24), std("#0d1a22", { roughness: 0.2 }));
  dial.position.set(0, 0.014, 0.06);
  g.add(band, face, dial);
  return g;
}

type ShoeType = "sneaker" | "oxford" | "boot" | "loafer";
function shoePair(type: ShoeType, color: string) {
  const s = new THREE.Shape();
  // side profile, toe at +x
  const top = type === "boot" ? 0.17 : type === "sneaker" ? 0.09 : 0.075;
  s.moveTo(-0.13, 0);
  s.lineTo(0.14, 0);
  s.quadraticCurveTo(0.16, 0.05, 0.08, 0.06);
  s.lineTo(-0.02, top * 0.8);
  s.lineTo(-0.1, top);
  s.lineTo(-0.135, top * 0.9);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.085, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
  geo.translate(0, 0.015, -0.0425);
  geo.rotateY(-Math.PI / 2); // toe now points +z (out of the shelf)
  const upper = std(color, { roughness: type === "oxford" ? 0.35 : 0.75 });
  const sole = std(type === "sneaker" ? "#ffffff" : "#2a1a10");
  const g = new THREE.Group();
  for (const x of [-0.07, 0.07]) {
    const sh = new THREE.Mesh(geo, upper);
    sh.position.x = x;
    const so = box(0.11, 0.02, 0.3, sole, x, 0.008, 0);
    g.add(sh, so);
  }
  return g;
}
