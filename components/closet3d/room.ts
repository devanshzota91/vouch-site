import * as THREE from "three";
import {
  checkerMarble, darkPlanks, drawerFront, foldedFront, frieze, grandDoorTextures, limestone, mahoganyPlain,
  shirtCutout, shoeCutout, sunglassesCutout, tieRoll, trouserCutout, wallPanels, watchFace, type ShoeKind,
} from "./realTextures";
import { rug } from "./textures";

/*
 * Layout (metres). Front wall with the double doors at z = 0, facing +z (the visitor stands outside).
 * The closet is a long gallery behind it: x from -3.3 to 3.3, z from 0 to -11, 4.2 m high.
 * Wall cabinets: left wall front = accessories, left wall back = shirts,
 * right wall front = shoes, right wall back = trousers. All four are in view from the entrance.
 */
export const ROOM = { halfW: 3.3, d: 11, h: 4.2, center: new THREE.Vector3(0, 0, -5.6), doorW: 3.0, doorH: 3.5 };

const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...extra });
const physical = (extra: Partial<THREE.MeshPhysicalMaterialParameters>) => new THREE.MeshPhysicalMaterial(extra);

function box(w: number, h: number, d: number, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}
function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number) {
  o.position.set(x, y, z);
  return o;
}

const brassMat = () => std("#b8893a", { metalness: 1, roughness: 0.28 });

/* ================================ Entrance ================================ */
export async function buildEntrance(hi: boolean) {
  const g = new THREE.Group();
  const { doorW, doorH } = ROOM;
  const wallH = 6.2;
  const stone = std("#ffffff", { map: limestone(), roughness: 0.85 });
  const side = 7;
  // Facade in limestone around the doorway and fanlight
  const fanR = doorW / 2;
  g.add(box(side, wallH, 0.4, stone, -(doorW / 2 + side / 2 + 0.45), wallH / 2, 0.2));
  g.add(box(side, wallH, 0.4, stone, doorW / 2 + side / 2 + 0.45, wallH / 2, 0.2));
  // above the arch
  const archTop = new THREE.Shape();
  archTop.moveTo(-doorW / 2 - 0.45, doorH);
  archTop.lineTo(-doorW / 2 - 0.45, wallH);
  archTop.lineTo(doorW / 2 + 0.45, wallH);
  archTop.lineTo(doorW / 2 + 0.45, doorH);
  archTop.lineTo(doorW / 2, doorH);
  archTop.absarc(0, doorH, fanR, 0, Math.PI, false);
  archTop.lineTo(-doorW / 2 - 0.45, doorH);
  const aGeo = new THREE.ExtrudeGeometry(archTop, { depth: 0.4, bevelEnabled: false });
  aGeo.translate(0, 0, 0);
  g.add(new THREE.Mesh(aGeo, stone));
  g.add(box(0.45, doorH, 0.4, stone, -doorW / 2 - 0.225, doorH / 2, 0.2));
  g.add(box(0.45, doorH, 0.4, stone, doorW / 2 + 0.225, doorH / 2, 0.2));

  // Pilasters with capitals and bases either side
  const marbleTrim = std("#e9e1d2", { roughness: 0.35 });
  for (const s of [-1, 1]) {
    const x = s * (doorW / 2 + 0.85);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 4.4, 24, 1), marbleTrim);
    shaft.position.set(x, 2.55, 0.55);
    g.add(shaft);
    // fluting: thin dark grooves
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * Math.PI - Math.PI / 2;
      const fl = box(0.018, 4.2, 0.02, std("#b9ae9a"), x + Math.sin(a) * 0.205, 2.55, 0.55 + Math.cos(a) * 0.205);
      fl.rotation.y = a;
      g.add(fl);
    }
    g.add(box(0.62, 0.3, 0.62, marbleTrim, x, 0.15, 0.55));
    g.add(box(0.56, 0.1, 0.56, marbleTrim, x, 0.35, 0.55));
    g.add(box(0.66, 0.16, 0.66, marbleTrim, x, 4.82, 0.55));
    g.add(box(0.58, 0.12, 0.58, marbleTrim, x, 4.69, 0.55));
  }
  // Entablature and cornice across the top
  g.add(box(doorW + 3, 0.34, 0.75, marbleTrim, 0, 5.07, 0.55));
  g.add(box(doorW + 3.3, 0.14, 0.9, marbleTrim, 0, 5.31, 0.6));
  // Carved keystone
  const key = box(0.34, 0.5, 0.18, marbleTrim, 0, doorH + fanR - 0.05, 0.45);
  g.add(key);

  // Fanlight: glass lit warmly from inside, with radiating brass glazing bars
  const fanGlass = new THREE.Mesh(new THREE.CircleGeometry(fanR - 0.02, 48, 0, Math.PI), new THREE.MeshStandardMaterial({ color: "#2a1a10", emissive: "#ffcf86", emissiveIntensity: 0.55, roughness: 0.1 }));
  fanGlass.position.set(0, doorH, 0.1);
  g.add(fanGlass);
  const brass = brassMat();
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    const bar = box(0.03, fanR, 0.03, brass, Math.cos(a) * fanR / 2, doorH + Math.sin(a) * fanR / 2, 0.14);
    bar.rotation.z = a - Math.PI / 2;
    g.add(bar);
  }
  for (const r of [0.45, fanR - 0.02]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 48, Math.PI), brass);
    arc.position.set(0, doorH, 0.14);
    g.add(arc);
  }
  g.add(box(doorW, 0.06, 0.08, brass, 0, doorH, 0.14));

  // Polished marble landing
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), std("#ffffff", { map: checkerMarble(), roughness: 0.12, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 5);
  g.add(floor);
  // Two steps up to the doors
  g.add(box(doorW + 2.6, 0.08, 0.5, marbleTrim, 0, 0.04, 0.6));

  // Antique brass lanterns on scrolled brackets
  const lanterns: { flame: THREE.Mesh; light: THREE.PointLight; seed: number }[] = [];
  for (const s of [-1, 1]) {
    const L = lantern(s as -1 | 1);
    L.group.position.set(s * (doorW / 2 + 1.75), 2.7, 0.42);
    g.add(L.group);
    lanterns.push({ flame: L.flame, light: L.light, seed: s * 7.3 });
  }
  // Soft light pooling down the facade
  const wash = new THREE.SpotLight("#ffd9a0", 6, 9, 0.75, 0.6, 1.4);
  wash.position.set(0, 6, 4);
  wash.target.position.set(0, 1.6, 0);
  g.add(wash, wash.target);

  // The double doors
  const t = await grandDoorTextures(hi ? 2 : 1);
  const leafW = doorW / 2;
  const edge = std("#2a0f07", { roughness: 0.5 });
  const leaves: THREE.Group[] = [];
  for (const half of [0, 1] as const) {
    const map = t.map.clone(), normal = t.normal.clone(), rough = t.rough.clone();
    for (const x of [map, normal, rough]) { x.repeat.set(0.5, 1); x.offset.set(half * 0.5, 0); x.needsUpdate = true; }
    const face = physical({ map, normalMap: normal, normalScale: new THREE.Vector2(1.1, 1.1), roughnessMap: rough, roughness: 1, clearcoat: 0.55, clearcoatRoughness: 0.25 });
    const back = std("#3a170c", { roughness: 0.5 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH, 0.1), [edge, edge, edge, edge, face, back]);
    const pivot = new THREE.Group();
    pivot.position.set(half ? doorW / 2 : -doorW / 2, 0, 0.12);
    mesh.position.set(half ? -leafW / 2 : leafW / 2, doorH / 2, 0);
    pivot.add(mesh);
    // Lion-free classic ring pulls on round backplates
    const hx = half ? -leafW + 0.22 : leafW - 0.22;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 32), brass);
    plate.rotation.x = Math.PI / 2;
    plate.position.set(hx, 1.05, 0.065);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 12, 40), brass);
    ring.position.set(hx, 0.98, 0.085);
    pivot.add(plate, ring);
    g.add(pivot);
    leaves.push(pivot);
  }

  return {
    group: g,
    setOpen(v: number) {
      const a = v * 1.55;
      leaves[0].rotation.y = a;
      leaves[1].rotation.y = -a;
    },
    update(time: number) {
      for (const l of lanterns) {
        const f = 0.85 + 0.15 * Math.sin(time * 9 + l.seed) * Math.sin(time * 3.7 + l.seed * 2);
        l.flame.scale.set(1, f, 1);
        l.light.intensity = 3.2 * f;
      }
    },
  };
}

/** Hexagonal brass-and-glass lantern on a scrolled wall bracket. */
function lantern(side: -1 | 1) {
  const group = new THREE.Group();
  const brass = brassMat();
  const dark = std("#2b2116", { metalness: 0.9, roughness: 0.45 });
  // scroll bracket from the wall
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, -0.15, -0.22), new THREE.Vector3(0, 0.25, -0.2), new THREE.Vector3(0, 0.45, 0.15), new THREE.Vector3(0, 0.32, 0.32),
  );
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8, false), dark));
  group.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 24), dark), 0, -0.15, -0.22).rotateX(Math.PI / 2));
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24, Math.PI * 1.6), dark);
  scroll.position.set(0, 0.05, -0.12);
  scroll.rotation.y = Math.PI / 2;
  group.add(scroll);
  // hanging lantern body
  const body = new THREE.Group();
  body.position.set(0, 0.02, 0.32);
  group.add(body);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.11, 0.36, 6, 1, true),
    new THREE.MeshPhysicalMaterial({ color: "#fff3dc", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  body.add(glass);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = box(0.014, 0.38, 0.014, brass, Math.cos(a) * 0.125, 0, Math.sin(a) * 0.125);
    body.add(post);
  }
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 6), brass);
  cap.position.y = 0.26;
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), brass);
  crown.position.y = 0.37;
  const base = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.12, 6), brass);
  base.rotation.x = Math.PI;
  base.position.y = -0.24;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), brass);
  finial.position.y = -0.32;
  body.add(cap, crown, base, finial);
  // candle and flame
  body.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 16), std("#f4ecd8", { roughness: 0.8 })), 0, -0.1, 0));
  const flameGeo = new THREE.SphereGeometry(0.03, 16, 12);
  flameGeo.scale(1, 2.2, 1);
  const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: "#ffd27a", toneMapped: false }));
  flame.position.y = 0.0;
  body.add(flame);
  const light = new THREE.PointLight("#ffb860", 3.2, 6, 1.6);
  light.position.set(0, 0.02, 0.32 + 0.06);
  group.add(light);
  void side;
  return { group, flame, light };
}

/* ================================ Gallery ================================ */
export function buildRoom(hi: boolean) {
  const g = new THREE.Group();
  const { halfW, d, h } = ROOM;
  const cz = -d / 2;
  const panels = wallPanels();
  const wallMat = std("#ffffff", { map: panels.map, normalMap: panels.normal, roughness: 0.45 });
  const plane = (pw: number, ph: number, mat: THREE.Material, pos: [number, number, number], rot: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    g.add(m);
    return m;
  };
  plane(halfW * 2, d, std("#ffffff", { map: darkPlanks(), roughness: 0.28, metalness: 0 }), [0, 0, cz], [-Math.PI / 2, 0, 0]);
  plane(halfW * 2, h, wallMat, [0, h / 2, -d], [0, 0, 0]);
  plane(d, h, wallMat, [-halfW, h / 2, cz], [0, Math.PI / 2, 0]);
  plane(d, h, wallMat, [halfW, h / 2, cz], [0, -Math.PI / 2, 0]);
  plane(halfW * 2, h, wallMat, [0, h / 2, -0.21], [0, Math.PI, 0]);
  // Dark coffered ceiling with recessed downlights
  plane(halfW * 2, d, std("#1c130e", { roughness: 0.8 }), [0, h, cz], [Math.PI / 2, 0, 0]);
  const beamMat = std("#2a1a10", { roughness: 0.6 });
  for (let z = -1; z > -d; z -= 2.2) g.add(box(halfW * 2, 0.18, 0.16, beamMat, 0, h - 0.09, z));
  g.add(box(0.16, 0.18, d, beamMat, 0, h - 0.09, cz));
  const glowMat = new THREE.MeshBasicMaterial({ color: "#fff1d6", toneMapped: false });
  for (let z = -2.1; z > -d; z -= 2.2) for (const x of [-1.6, 1.6]) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), glowMat);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, h - 0.01, z);
    g.add(disc);
  }

  // Lighting: very low ambient, warm cabinet light does the work (like a boutique at night)
  g.add(new THREE.HemisphereLight("#ffe9cc", "#120a06", 0.18));

  // Wall cabinets: two per side wall
  const units: { kind: Kind; side: -1 | 1; z: number }[] = [
    { kind: "accessories", side: -1, z: -2.85 },
    { kind: "shirts", side: -1, z: -8.15 },
    { kind: "shoes", side: 1, z: -2.85 },
    { kind: "trousers", side: 1, z: -8.15 },
  ];
  const UL = 4.9;
  for (const u of units) {
    const unit = wallUnit(u.kind, UL, hi);
    unit.position.set(u.side * (halfW - 0.33), 0, u.z);
    unit.rotation.y = u.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(unit);
    // warm light from inside the glazed cabinets onto the room
    const l = new THREE.PointLight("#ffcf8a", 6, 6, 1.6);
    l.position.set(u.side * (halfW - 0.9), 2.2, u.z);
    g.add(l);
    const spot = new THREE.SpotLight("#ffe3b8", 26, 7, 0.55, 0.6, 1.5);
    spot.position.set(u.side * (halfW - 1.8), h - 0.05, u.z);
    spot.target.position.set(u.side * halfW, 1.4, u.z);
    g.add(spot, spot.target);
  }

  // Back wall: tall carved mirror between two lit niches of knitwear
  const frame = std("#3a170c", { map: mahoganyPlain(12), roughness: 0.4 });
  g.add(box(1.5, 3.0, 0.12, frame, 0, 1.7, -d + 0.07));
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 2.76), new THREE.MeshStandardMaterial({ color: "#8a8f96", metalness: 1, roughness: 0.04 }));
  mirror.position.set(0, 1.7, -d + 0.14);
  g.add(mirror);
  for (const s of [-1, 1]) {
    const niche = new THREE.Group();
    niche.position.set(s * 1.9, 0, -d + 0.3);
    niche.add(box(1.5, 3.0, 0.5, std("#2a0f07"), 0, 1.7, -0.1));
    niche.add(box(1.3, 2.7, 0.05, new THREE.MeshStandardMaterial({ color: "#3b2a18", emissive: "#eec385", emissiveIntensity: 0.4 }), 0, 1.75, 0.13));
    for (let r = 0; r < 4; r++) {
      niche.add(box(1.3, 0.03, 0.4, std("#2a0f07"), 0, 0.55 + r * 0.68, 0.0));
      const stack = foldedFront(["#2b3a55", "#8a2a2a", "#c9b99a", "#3f4a3a"].slice(r % 2, r % 2 + 3), "plain", r + s * 10);
      for (let c = 0; c < 3; c++) niche.add(box(0.34, 0.2, 0.3, [std("#555"), std("#555"), std("#777"), std("#333"), std("#ffffff", { map: stack, roughness: 0.95 }), std("#333")], -0.42 + c * 0.42, 0.67 + r * 0.68, 0.02));
    }
    g.add(niche);
  }

  // Round rug and projector at the centre
  const r = new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), new THREE.MeshStandardMaterial({ map: rug(), roughness: 1 }));
  r.rotation.x = -Math.PI / 2;
  r.position.set(0, 0.005, cz - 0.1);
  g.add(r);
  return { group: g };
}

type Kind = "shirts" | "trousers" | "accessories" | "shoes";

/**
 * A boutique wall unit L metres long, facing +z (into the room) before rotation:
 * drawer base, glazed backlit display bays, carved cornice.
 */
function wallUnit(kind: Kind, L: number, hi: boolean) {
  const g = new THREE.Group();
  const wood = std("#ffffff", { map: mahoganyPlain(kind.length), roughness: 0.38 });
  const dark = std("#2a0f07", { roughness: 0.5 });
  const brass = brassMat();
  const df = drawerFront();
  const drawerMat = physical({ map: df.map, normalMap: df.normal, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const D = 0.62;
  // base cabinet with drawers
  g.add(box(L, 0.95, D, dark, 0, 0.475, 0));
  const cols = Math.round(L / 0.6), cw = L / cols;
  for (let c = 0; c < cols; c++) for (let r = 0; r < 3; r++) {
    const x = -L / 2 + cw / 2 + c * cw, y = 0.16 + r * 0.29;
    g.add(box(cw - 0.03, 0.26, 0.03, [dark, dark, dark, dark, drawerMat, dark], x, y, D / 2 + 0.01));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), brass), x, y, D / 2 + 0.04));
  }
  g.add(box(L + 0.04, 0.05, D + 0.04, wood, 0, 0.975, 0.0)); // counter
  // upper glazed display
  const UD = 0.42, y0 = 1.0, y1 = 2.95;
  const back = new THREE.MeshStandardMaterial({ color: "#3b2a18", emissive: "#eec385", emissiveIntensity: 0.42, roughness: 0.9 });
  g.add(box(L, y1 - y0, 0.04, back, 0, (y0 + y1) / 2, -D / 2 + 0.04));
  const bays = Math.round(L / 0.98), bw = L / bays;
  for (let b = 0; b <= bays; b++) g.add(box(0.06, y1 - y0, UD, wood, -L / 2 + b * bw, (y0 + y1) / 2, -D / 2 + UD / 2));
  g.add(box(L, 0.06, UD, wood, 0, y1, -D / 2 + UD / 2));
  // LED strip along the top of every bay
  g.add(box(L - 0.1, 0.015, 0.02, new THREE.MeshBasicMaterial({ color: "#fff1d6", toneMapped: false }), 0, y1 - 0.05, -D / 2 + UD - 0.06));
  // glass front with reflections
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(L, y1 - y0), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0.02, metalness: 0, depthWrite: false }));
  glass.position.set(0, (y0 + y1) / 2, -D / 2 + UD + 0.005);
  g.add(glass);
  // carved cornice
  const fr = frieze();
  const corn = physical({ map: fr.map, normalMap: fr.normal, roughness: 0.45, clearcoat: 0.3 });
  fr.map.repeat.set(L / 1.2, 1);
  fr.normal.repeat.set(L / 1.2, 1);
  g.add(box(L + 0.1, 0.36, 0.1, [dark, dark, dark, dark, corn, dark], 0, y1 + 0.21, -D / 2 + UD + 0.0));
  g.add(box(L + 0.24, 0.07, 0.5, wood, 0, y1 + 0.42, -D / 2 + UD / 2 + 0.04));
  // pilasters between bays (front)
  for (let b = 0; b <= bays; b++) g.add(box(0.08, y1 - y0 + 0.36, 0.05, wood, -L / 2 + b * bw, (y0 + y1 + 0.36) / 2, -D / 2 + UD + 0.02));

  const inner = new THREE.Group();
  inner.position.set(0, 0, -D / 2 + 0.06);
  g.add(inner);
  const shelf = (y: number) => { for (let b = 0; b < bays; b++) inner.add(box(bw - 0.07, 0.025, UD - 0.08, wood, -L / 2 + bw / 2 + b * bw, y, UD / 2 - 0.04)); };
  const cut = (t: THREE.Texture, w: number, hgt: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.9, side: THREE.DoubleSide }));
  const bayX = (b: number) => -L / 2 + bw / 2 + b * bw;

  if (kind === "shirts") {
    const cols2: [string, "plain" | "oxford" | "check" | "stripe" | "linen"][] = [["#f4f2ee", "oxford"], ["#a9c8e6", "oxford"], ["#ffffff", "plain"], ["#f2e6d2", "linen"], ["#5c7fa8", "check"]];
    for (let b = 0; b < bays; b++) {
      const [c, wv] = cols2[b % cols2.length];
      // one shirt displayed on a hanger, folded stacks beneath
      const s = cut(shirtCutout(c, wv, b), 0.56, 0.74);
      s.position.set(bayX(b), 2.45, UD / 2);
      inner.add(s);
      const hanger = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 12, Math.PI * 1.3), brass);
      hanger.position.set(bayX(b), 2.86, UD / 2);
      inner.add(hanger);
      shelf(1.9);
      shelf(1.45);
      for (const [y, set] of [[1.92, ["#f4f2ee", "#a9c8e6", "#ffffff"]], [1.47, ["#2b3a55", "#e8d9bc", "#9c2f2f"]]] as const) {
        for (let k = 0; k < 2; k++) {
          const ff = foldedFront([...set].reverse(), "oxford", b * 3 + k);
          inner.add(box(0.36, 0.2, 0.3, [std(set[0]), std(set[0]), std(set[2]), std(set[0]), std("#ffffff", { map: ff, roughness: 0.95 }), std(set[0])], bayX(b) - 0.2 + k * 0.4, y + 0.1, UD / 2 - 0.02));
        }
      }
    }
  }
  if (kind === "trousers") {
    const tc: [string, "plain" | "denim" | "linen"][] = [["#2f3a52", "plain"], ["#3f5f8f", "denim"], ["#c9b593", "linen"], ["#3a3d42", "plain"], ["#1f2a44", "denim"]];
    for (let b = 0; b < bays; b++) {
      for (let k = 0; k < 2; k++) {
        const [c, wv] = tc[(b + k) % tc.length];
        const t = cut(trouserCutout(c, wv, b * 2 + k), 0.3, 0.66);
        t.position.set(bayX(b) - 0.17 + k * 0.34, 2.45, UD / 2 - 0.03 * k);
        inner.add(t);
      }
      shelf(1.75);
      const ff = foldedFront(["#2f4a72", "#4a6a96", "#1b2a44", "#7d9cc4"], "denim", b);
      for (let k = 0; k < 2; k++) inner.add(box(0.4, 0.24, 0.3, [std("#2f4a72"), std("#2f4a72"), std("#4a6a96"), std("#2f4a72"), std("#ffffff", { map: ff, roughness: 0.95 }), std("#2f4a72")], bayX(b) - 0.21 + k * 0.42, 1.88, UD / 2 - 0.02));
      shelf(1.3);
      const ch = foldedFront(["#d5c3a1", "#3a3d42", "#efe6d2"], "plain", b + 40);
      for (let k = 0; k < 2; k++) inner.add(box(0.4, 0.2, 0.3, [std("#d5c3a1"), std("#d5c3a1"), std("#3a3d42"), std("#d5c3a1"), std("#ffffff", { map: ch, roughness: 0.95 }), std("#d5c3a1")], bayX(b) - 0.21 + k * 0.42, 1.41, UD / 2 - 0.02));
    }
  }
  if (kind === "shoes") {
    const kinds: ShoeKind[] = ["oxford", "loafer", "monk", "boot", "sneaker"];
    const cols3 = ["#3a1d10", "#1b1310", "#6b4a2f", "#8a5a32", "#f2f0ea", "#2a1a12"];
    for (const y of [1.18, 1.62, 2.06, 2.5]) {
      for (let b = 0; b < bays; b++) {
        const sh = box(bw - 0.07, 0.025, UD - 0.06, wood, bayX(b), y, UD / 2 - 0.03);
        sh.rotation.x = 0.16;
        inner.add(sh);
        const kk = kinds[(b + Math.round(y * 3)) % kinds.length];
        const col = cols3[(b * 2 + Math.round(y * 5)) % cols3.length];
        const tx = shoeCutout(kk, kk === "sneaker" ? "#f2f0ea" : col, b + y * 10);
        for (let k = 0; k < 2; k++) {
          const s = cut(tx, 0.3, 0.14);
          s.position.set(bayX(b) - 0.17 + k * 0.33, y + 0.08, UD / 2 + 0.02 - k * 0.04);
          s.rotation.x = -0.06;
          inner.add(s);
        }
      }
    }
  }
  if (kind === "accessories") {
    for (let b = 0; b < bays; b++) {
      const kindBay = b % 5;
      if (kindBay === 0 || kindBay === 3) {
        // rolled silk ties in a cubby grid
        const tieCols = ["#7a1f2e", "#1f2b4a", "#2f5d3a", "#b08a3a", "#5a1f5e", "#9b2c2c", "#26303f", "#406080", "#6b2b1b"];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
          const disc = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshStandardMaterial({ map: tieRoll(tieCols[(r * 4 + c + b) % tieCols.length], r * 9 + c + b), roughness: 0.35 }));
          disc.position.set(bayX(b) - 0.3 + c * 0.2, 1.3 + r * 0.3, UD / 2 + 0.05);
          inner.add(disc);
        }
        for (let r = 0; r < 6; r++) inner.add(box(bw - 0.08, 0.02, UD - 0.08, wood, bayX(b), 1.16 + r * 0.3, UD / 2 - 0.04));
      } else if (kindBay === 1) {
        // watches on tilted cushions
        const metals = [["#c3c8ce", "#0d1a22"], ["#d4af37", "#f3efe3"], ["#c3c8ce", "#163a5c"], ["#8a5a32", "#1b1b1b"], ["#d4af37", "#0d1a22"], ["#c3c8ce", "#f3efe3"]];
        for (const y of [1.3, 1.8, 2.3]) {
          const pad = box(bw - 0.1, 0.05, UD - 0.1, std("#3b0f1c", { roughness: 1 }), bayX(b), y, UD / 2 - 0.02);
          pad.rotation.x = 0.35;
          inner.add(pad);
          for (let k = 0; k < 3; k++) {
            const [m, dl] = metals[(k + Math.round(y * 2) + b) % metals.length];
            const face = new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), new THREE.MeshStandardMaterial({ map: watchFace(m, dl), metalness: 0.6, roughness: 0.25 }));
            face.position.set(bayX(b) - 0.27 + k * 0.27, y + 0.07, UD / 2 + 0.04);
            face.rotation.x = -0.35;
            inner.add(face);
            const strap = box(0.05, 0.2, 0.01, std(m === "#8a5a32" ? "#5a3520" : m, { metalness: m === "#8a5a32" ? 0 : 0.8, roughness: 0.35 }), bayX(b) - 0.27 + k * 0.27, y + 0.07, UD / 2 + 0.035);
            strap.rotation.x = -0.35;
            inner.add(strap);
          }
        }
      } else if (kindBay === 2) {
        // hats and caps on the top shelf, folded pocket squares and scarves below
        shelf(2.2);
        const hats = [hat("#1b1b1b", 1), hat("#b08a5a", 1), hat("#2b3a55", 0)];
        hats.forEach((ht, i) => inner.add(at(ht, bayX(b) - 0.28 + i * 0.28, 2.23, UD / 2 - 0.02)));
        shelf(1.6);
        const sc = foldedFront(["#d8b15c", "#9a2b2b", "#e8d7b5", "#3a5a7a", "#26303f"], "check", b);
        inner.add(box(0.7, 0.3, 0.28, [std("#d8b15c"), std("#d8b15c"), std("#26303f"), std("#d8b15c"), std("#ffffff", { map: sc, roughness: 0.95 }), std("#d8b15c")], bayX(b), 1.77, UD / 2 - 0.02));
        for (let k = 0; k < 4; k++) {
          const sq = box(0.16, 0.012, 0.16, std(["#ffffff", "#a9c8e6", "#e8d7b5", "#9b2c2c"][k], { roughness: 0.9 }), bayX(b) - 0.3 + k * 0.2, 1.08 + 0.006, UD / 2 - 0.02);
          inner.add(sq);
        }
      } else {
        // sunglasses rows
        for (let r = 0; r < 5; r++) {
          inner.add(box(bw - 0.08, 0.02, UD - 0.08, wood, bayX(b), 1.16 + r * 0.34, UD / 2 - 0.04));
          for (let k = 0; k < 2; k++) {
            const sg = cut(sunglassesCutout(["#111111", "#5a3520", "#c9a24a", "#2b2b2b"][(r + k + b) % 4]), 0.3, 0.11);
            sg.position.set(bayX(b) - 0.17 + k * 0.34, 1.25 + r * 0.34, UD / 2 + 0.03);
            inner.add(sg);
          }
        }
      }
    }
  }
  void hi;
  return g;
}

function hat(color: string, kind: 0 | 1) {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.85 });
  if (kind === 0) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), m);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.012, 24, 1, false, 0, Math.PI), m);
    brim.position.set(0, 0.006, 0.08);
    brim.rotation.y = Math.PI / 2;
    g.add(crown, brim);
  } else {
    const crownGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.12, 28);
    const crown = new THREE.Mesh(crownGeo, m);
    crown.position.y = 0.065;
    const dent = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m);
    dent.position.y = 0.11;
    dent.scale.set(1, 0.35, 1.15);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.008, 32), m);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.091, 0.091, 0.022, 28), std("#1a1210"));
    band.position.y = 0.022;
    g.add(crown, dent, brim, band);
  }
  return g;
}
