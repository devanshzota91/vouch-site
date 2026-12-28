import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { outfits } from "@/data/outfits";
import { createHologram, hologramMaterial } from "./hologram";
import { ROOM, buildEntrance, buildRoom } from "./room";
import { outfitCard } from "./textures";

/*
 * Timeline, driven by scroll progress p (0 to 1). No on-screen text: the camera tells the story.
 *   0.00 to 0.12  first person through smart glasses, facing the carved doors
 *   0.12 to 0.30  the doors swing open from the middle
 *   0.28 to 0.44  the camera pulls straight back out of the wearer's head; the see-through hologram appears in front
 *   0.42 to 0.66  the hologram walks into the gallery, camera following directly behind and through him
 *   0.62 to 0.80  he steps aside; the camera stops at the entrance with all four wall cabinets in view
 *   0.80 to 0.94  camera moves to the outfit ring, which powers up
 *   0.94 to 1.00  hold: the ring is swipeable
 */
export const PHASE = { hudOut: [0.28, 0.36], ring: [0.88, 1] } as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export type ClosetScene = Awaited<ReturnType<typeof createClosetScene>>;

export async function createClosetScene(canvas: HTMLCanvasElement, opts: { hi: boolean; onActive: (i: number) => void; reduced: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.hi ? 2 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor("#0a0605");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#0a0605", 16, 34);
  // Image-based lighting gives wood, brass, glass and marble believable reflections.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.26;
  const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 60);

  const entrance = await buildEntrance(opts.hi);
  scene.add(entrance.group);
  const room = buildRoom(opts.hi);
  scene.add(room.group);

  // Soft glow on flames, fanlight, LEDs and the hologram
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), opts.hi ? 0.32 : 0.26, 0.45, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const holo = createHologram();
  scene.add(holo.root);

  /* -------------------------- Outfit ring -------------------------- */
  const ring = new THREE.Group();
  ring.position.set(ROOM.center.x, 1.55, ROOM.center.z);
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
    // Hologram: starts where the viewer stands, walks straight in, then steps aside to the left.
    const walkT = easeIO(seg(p, 0.42, 0.64));
    const sideT = easeIO(seg(p, 0.62, 0.76));
    holoPos.set(0, 0, 2.32 + (-2.9 - 2.32) * walkT);
    holoPos.x = -1.55 * sideT;
    holoPos.z += (-4.1 - -2.9) * sideT;
    holo.root.position.copy(holoPos);
    const faceRing = Math.atan2(ROOM.center.x - holoPos.x, ROOM.center.z - holoPos.z);
    holo.root.rotation.y = Math.PI + (faceRing - Math.PI) * ease(seg(p, 0.7, 0.8));
    const walking = clamp(seg(p, 0.42, 0.46) - seg(p, 0.76, 0.8));

    const bob = p < 0.3 && !opts.reduced ? Math.sin(time * 1.7) * 0.008 : 0;
    // 1. Through the eyes, facing the doors; pushing forward as they open
    // Standing back a few steps so the whole doorway, fanlight and both lanterns are in view
    camPos.set(0, 1.68 + bob, portrait ? 6.2 : 4.8);
    camLook.set(0, 2.15, 0);
    const push = easeIO(seg(p, 0.12, 0.28));
    camPos.lerp(v(0, 1.68 + bob, 2.24), push);
    camLook.lerp(v(0, 1.62, 0), push);
    // 2. Pull straight back along the same line: the hologram materialises in front of us
    const back = easeIO(seg(p, 0.28, 0.44));
    const behind = portrait ? 3.6 : 3.0;
    camPos.lerp(v(0, 1.9, 2.32 + behind), back);
    camLook.lerp(v(0, 1.55, -4), back);
    // 3. Follow directly behind him as he walks in (we look through him)
    const follow = easeIO(seg(p, 0.42, 0.48));
    tmp.set(0, 1.9, Math.max(holoPos.z + behind, 0.9));
    camPos.lerp(tmp, follow);
    tmp.set(0, 1.5, holoPos.z - 6);
    camLook.lerp(tmp, follow);
    // 4. Stop just inside the doors: the whole gallery, all four cabinets in view
    const view = easeIO(seg(p, 0.62, 0.78));
    camPos.lerp(v(0, 2.05, portrait ? 0.15 : -0.25), view);
    camLook.lerp(v(0, 1.45, -11), view);
    // 5. Move up to the outfit ring
    const settle = easeIO(seg(p, 0.8, 0.94));
    camPos.lerp(v(portrait ? 0 : 0.55, 2.1, portrait ? -1.1 : -1.75), settle);
    camLook.lerp(v(portrait ? 0 : 0.95, portrait ? 1.35 : 1.5, -5.6), settle);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    const fpFov = portrait ? 66 : 52;
    const tpFov = portrait ? 72 : 58; // wide enough to hold both side walls
    camera.fov = fpFov + (tpFov - fpFov) * back;
    camera.updateProjectionMatrix();

    entrance.setOpen(ease(seg(p, 0.12, 0.3)));
    entrance.update(time);
    return { walking, holoOpacity: ease(seg(p, 0.3, 0.4)) };
  }

  /* ---------------------------- Loop ---------------------------- */
  const clock = new THREE.Clock();
  let raf = 0;
  let running = false;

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

    composer.render();
  }


  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  resize();

  return {
    setProgress(p: number) { progress = clamp(p); },
    start() { if (!running) { running = true; clock.getDelta(); frame(); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    resize,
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
      composer.dispose();
      pmrem.dispose();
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
