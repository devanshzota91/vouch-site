import * as THREE from "three";
import { outfits } from "@/data/outfits";
import { createHologram, hologramMaterial } from "./hologram";
import { ROOM, buildEntrance, buildRoom } from "./room";
import { outfitCard } from "./textures";

/*
 * Timeline, driven by scroll progress p (0 to 1):
 *   0.00 to 0.12  first person through smart glasses, facing the carved doors
 *   0.12 to 0.30  the doors swing open from the middle
 *   0.28 to 0.46  the camera slips out of the wearer's head into third person; the hologram appears
 *   0.40 to 0.66  the hologram walks in, camera following, and steps aside
 *   0.62 to 0.84  camera rises and circles the room once, showing each corner
 *   0.84 to 0.94  camera settles in front of the outfit ring, which powers up
 *   0.94 to 1.00  hold: the ring is swipeable
 */
export const PHASE = { hudOut: [0.28, 0.36], labels: [0.64, 0.86], ring: [0.88, 1] } as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export type ClosetScene = ReturnType<typeof createClosetScene>;

export function createClosetScene(canvas: HTMLCanvasElement, opts: { hi: boolean; onActive: (i: number) => void; reduced: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.hi ? 2 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor("#120a16");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#120a16", 14, 30);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 60);

  const entrance = buildEntrance(opts.hi);
  scene.add(entrance.group);
  const room = buildRoom(opts.hi);
  scene.add(room.group);
  scene.add(new THREE.AmbientLight("#ffffff", 0.25));

  const holo = createHologram();
  scene.add(holo.root);

  /* -------------------------- Outfit ring -------------------------- */
  const ring = new THREE.Group();
  ring.position.set(ROOM.center.x, 1.5, ROOM.center.z);
  scene.add(ring);
  const N = outfits.length;
  const STEP = (Math.PI * 2) / N;
  const RADIUS = 1.5;
  const cards = outfits.map((o, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: outfitCard(o, i), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.15), mat);
    ring.add(m);
    return m;
  });
  // Projector base and light cone
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.14, 48), new THREE.MeshStandardMaterial({ color: "#1a1020", metalness: 0.7, roughness: 0.3 }));
  base.position.set(ROOM.center.x, 0.07, ROOM.center.z);
  scene.add(base);
  const baseGlow = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 48), new THREE.MeshBasicMaterial({ color: "#58eaff", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  baseGlow.rotation.x = -Math.PI / 2;
  baseGlow.position.set(ROOM.center.x, 0.145, ROOM.center.z);
  scene.add(baseGlow);
  const coneMat = hologramMaterial(new THREE.Color("#58eaff"), 0.5);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.42, 1.25, 48, 1, true), coneMat);
  cone.position.set(ROOM.center.x, 0.78, ROOM.center.z);
  scene.add(cone);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(RADIUS + 0.05, 0.006, 6, 96), new THREE.MeshBasicMaterial({ color: "#8ff7ff", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  orbit.rotation.x = Math.PI / 2;
  orbit.position.y = -0.62;
  ring.add(orbit);

  let angle = 0; // ring rotation
  let target = 0; // where presentation mode is heading
  let vel = 0;
  let dragging = false;
  let touched = false;
  let active = -1;
  let idleTimer = 0; // seconds since the last automatic step

  /* -------------------------- Camera path -------------------------- */
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const holoPos = new THREE.Vector3();
  let aspect = 1;
  let progress = 0;

  function place(p: number, time: number) {
    const portrait = aspect < 0.85;
    // Hologram path: starts where the viewer stands, walks in, steps aside to face the ring.
    const walkT = easeIO(seg(p, 0.4, 0.6));
    const sideT = easeIO(seg(p, 0.58, 0.72));
    holoPos.set(0, 0, 2.32 + (-2.4 - 2.32) * walkT);
    holoPos.x = -2.0 * sideT;
    holoPos.z += (-6.6 - -2.4) * sideT;
    holo.root.position.copy(holoPos);
    const faceRing = Math.atan2(ROOM.center.x - holoPos.x, ROOM.center.z - holoPos.z);
    holo.root.rotation.y = Math.PI + (faceRing - Math.PI) * sideT;
    const walking = clamp(seg(p, 0.4, 0.44) - seg(p, 0.7, 0.74));

    // Camera keyframes, blended in sequence so later stages take over.
    const bob = p < 0.3 && !opts.reduced ? Math.sin(time * 1.7) * 0.008 : 0;
    camPos.set(0, 1.66 + bob, 2.95);
    camLook.set(0, 1.55, 0);
    const push = easeIO(seg(p, 0.12, 0.28));
    camPos.lerp(v(0, 1.66 + bob, 2.24), push);
    const out = easeIO(seg(p, 0.28, 0.46));
    camPos.lerp(v(portrait ? 0.6 : 1.1, 2.3, portrait ? 6.4 : 5.2), out);
    camLook.lerp(v(0, 1.25, 0.6), out);
    const follow = easeIO(seg(p, 0.42, 0.5));
    tmp.copy(holoPos).add(v(portrait ? 0.5 : 0.9, 2.1, portrait ? 3.8 : 3.0));
    camPos.lerp(tmp, follow);
    tmp.copy(holoPos).add(v(0, 1.15, -2.6));
    camLook.lerp(tmp, follow);
    // Reveal: rise above the walls and circle the room once so every corner faces us in turn.
    const rise = easeIO(seg(p, 0.6, 0.67));
    const spin = easeIO(seg(p, 0.62, 0.84)) * Math.PI * 2;
    const R = portrait ? 9.5 : 7.2, H = portrait ? 7.5 : 5.6;
    tmp.set(ROOM.center.x + Math.sin(spin) * R, H, ROOM.center.z + Math.cos(spin) * R);
    camPos.lerp(tmp, rise);
    camLook.lerp(v(0, 0.8, -5), rise);
    const settle = easeIO(seg(p, 0.84, 0.94));
    // Wide screens: the outfit panel sits on the right, so frame the ring left of centre.
    camPos.lerp(v(portrait ? 0 : 0.55, 2.2, portrait ? -0.2 : -1.0), settle);
    camLook.lerp(v(portrait ? 0 : 0.95, portrait ? 1.3 : 1.45, -5), settle);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    // A small dolly-zoom as we leave the lens: field of view widens, then relaxes.
    const fpFov = portrait ? 66 : 52;
    const tpFov = portrait ? 62 : 48;
    camera.fov = fpFov + (tpFov - fpFov) * out + Math.sin(out * Math.PI) * 8;
    camera.updateProjectionMatrix();

    entrance.setOpen(ease(seg(p, 0.12, 0.3)));
    entrance.setOpacity(1 - ease(seg(p, 0.6, 0.66)));

    const holoOpacity = ease(seg(p, 0.3, 0.38));
    return { walking, holoOpacity };
  }

  /* ---------------------------- Loop ---------------------------- */
  const clock = new THREE.Clock();
  let raf = 0;
  let running = false;
  const anchorsOut = room.anchors.map(() => ({ x: 0, y: 0, visible: false }));

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    const { walking, holoOpacity } = place(progress, time);
    holo.update(dt, time, walking, holoOpacity);

    // Ring: power-up, auto spin, swipe inertia, snapping
    const power = ease(seg(progress, 0.85, 0.95));
    ring.visible = cone.visible = power > 0.01;
    ring.scale.setScalar(0.6 + 0.4 * power);
    coneMat.uniforms.uTime.value = time;
    coneMat.uniforms.uOpacity.value = 0.32 * power;
    (baseGlow.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.6 * power;
    if (!dragging) {
      if (!touched && !opts.reduced && power > 0.9) {
        // Presentation mode: glide to the next look every few seconds.
        idleTimer += dt;
        if (idleTimer > 3.6) { idleTimer = 0; target = Math.round(angle / STEP) * STEP - STEP; }
        angle += (target - angle) * Math.min(1, dt * 3.5);
      } else if (!touched) {
        angle += (target - angle) * Math.min(1, dt * 3.5);
      } else {
        angle += vel * dt;
        vel *= Math.pow(0.04, dt);
        if (Math.abs(vel) < 0.6) {
          const target = Math.round(angle / STEP) * STEP;
          angle += (target - angle) * Math.min(1, dt * 7);
        }
      }
    }
    cards.forEach((c, i) => {
      const a = i * STEP + angle;
      c.position.set(Math.sin(a) * RADIUS, Math.sin(time * 1.3 + i) * 0.03, Math.cos(a) * RADIUS);
      c.rotation.y = a;
      const front = (Math.cos(a) + 1) / 2; // 1 facing the camera, 0 at the back
      c.scale.setScalar(0.8 + 0.4 * front ** 3);
      (c.material as THREE.MeshBasicMaterial).opacity = (0.18 + 0.82 * front ** 2) * power;
    });
    const idx = ((Math.round(-angle / STEP) % N) + N) % N;
    if (idx !== active && power > 0.5) { active = idx; opts.onActive(idx); }

    // Corner labels projected to screen space
    const show = ease(seg(progress, 0.64, 0.68)) * (1 - ease(seg(progress, 0.83, 0.86)));
    room.anchors.forEach((a, i) => {
      tmp.copy(a.pos).project(camera);
      anchorsOut[i].x = (tmp.x * 0.5 + 0.5) * canvas.clientWidth;
      anchorsOut[i].y = (-tmp.y * 0.5 + 0.5) * canvas.clientHeight;
      // Only label a corner while the camera can see its open front.
      const facing = (camera.position.x - a.pos.x) * (ROOM.center.x - a.pos.x) + (camera.position.z - a.pos.z) * (ROOM.center.z - a.pos.z);
      anchorsOut[i].visible = show > 0.05 && tmp.z < 1 && facing > 0;
    });
    labelCb?.(anchorsOut, show);
    renderer.render(scene, camera);
  }

  let labelCb: ((a: typeof anchorsOut, opacity: number) => void) | null = null;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  resize();

  return {
    setProgress(p: number) { progress = clamp(p); },
    start() { if (!running) { running = true; clock.getDelta(); frame(); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    resize,
    onLabels(cb: typeof labelCb) { labelCb = cb; },
    labels: room.anchors.map((a) => a.label),
    ringReady: () => progress > 0.9,
    dragStart() { dragging = true; touched = true; vel = 0; },
    dragMove(dxPx: number, dt: number) {
      const d = dxPx * 0.0085;
      angle += d;
      vel = dt > 0 ? d / dt : 0;
    },
    dragEnd() { dragging = false; },
    go(dir: 1 | -1) { touched = true; vel = 0; angle = (Math.round(angle / STEP) - dir) * STEP; },
    goTo(i: number) { touched = true; vel = 0; const cur = Math.round(-angle / STEP); let d = ((i - cur) % N + N) % N; if (d > N / 2) d -= N; angle = -(cur + d) * STEP; },
    dispose() {
      this.stop();
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mt of mats) {
          for (const k of Object.keys(mt)) {
            const val = (mt as unknown as Record<string, unknown>)[k];
            if (val instanceof THREE.Texture) val.dispose();
          }
          mt.dispose();
        }
      });
    },
  };
}
