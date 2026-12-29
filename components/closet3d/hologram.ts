import * as THREE from "three";

/** Shared hologram look: fresnel rim, moving scanlines, a little flicker, additive glow. */
export function hologramMaterial(color = new THREE.Color("#58eaff"), strength = 1) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: color },
      uOpacity: { value: 1 },
      uStrength: { value: strength },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vY = wp.y;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uStrength;
      varying vec3 vN;
      varying vec3 vV;
      varying float vY;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float scan = 0.65 + 0.35 * step(0.5, fract(vY * 55.0 - uTime * 1.6));
        float band = smoothstep(0.0, 0.05, abs(fract(vY * 0.6 - uTime * 0.35) - 0.5)) * 0.25 + 0.75;
        float flick = 0.92 + 0.08 * sin(uTime * 37.0) * sin(uTime * 11.0);
        float a = (0.22 + 0.85 * f) * scan * band * flick * uOpacity;
        vec3 c = uColor * (0.6 + 1.4 * f) * uStrength + vec3(0.6, 0.95, 1.0) * f * 0.5;
        gl_FragColor = vec4(c, a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

type Limb = { hip: THREE.Group; knee: THREE.Group; shoulder: THREE.Group; elbow: THREE.Group };

/**
 * A life-size human figure (about 1.78 m) built from smooth sculpted parts, so the
 * fresnel shader reads as a real body rather than a stick figure.
 * Faces +z; the root sits on the floor.
 */
export function createHologram() {
  const mat = hologramMaterial();
  const root = new THREE.Group();
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.96;
  root.add(pelvis);

  const add = (geo: THREE.BufferGeometry, parent: THREE.Object3D, pos?: [number, number, number], scale?: [number, number, number]) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    if (scale) m.scale.set(...scale);
    parent.add(m);
    return m;
  };

  // Torso: lathe profile from hips to neck, flattened front-to-back.
  const prof: [number, number][] = [
    [0.0, -0.08], [0.15, -0.07], [0.175, 0.0], [0.168, 0.08], [0.152, 0.16], [0.148, 0.22],
    [0.165, 0.3], [0.185, 0.38], [0.19, 0.44], [0.175, 0.5], [0.12, 0.535], [0.065, 0.55], [0.0, 0.555],
  ];
  const torso = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  add(torso, pelvis, [0, 0, 0], [1, 1, 0.62]);
  // Shoulders: a small joint so the arm blends into the torso
  add(new THREE.SphereGeometry(0.05, 20, 14), pelvis, [-0.19, 0.455, 0]);
  add(new THREE.SphereGeometry(0.05, 20, 14), pelvis, [0.19, 0.455, 0]);

  // Neck and head
  const neck = new THREE.Group();
  neck.position.y = 0.55;
  pelvis.add(neck);
  add(new THREE.CylinderGeometry(0.05, 0.058, 0.1, 20), neck, [0, 0.04, 0]);
  const head = new THREE.Group();
  head.position.y = 0.17;
  neck.add(head);
  add(new THREE.SphereGeometry(0.1, 32, 24), head, [0, 0, 0], [0.86, 1.12, 1]); // cranium
  add(new THREE.SphereGeometry(0.07, 24, 16), head, [0, -0.06, 0.03], [0.95, 0.85, 1]); // jaw
  add(new THREE.SphereGeometry(0.018, 12, 8), head, [0, -0.01, 0.1], [0.8, 1.2, 1.1]); // nose
  add(new THREE.SphereGeometry(0.02, 12, 8), head, [-0.088, -0.005, 0], [0.5, 1, 0.8]); // ears
  add(new THREE.SphereGeometry(0.02, 12, 8), head, [0.088, -0.005, 0], [0.5, 1, 0.8]);

  // Facial structure so the face reads as a person, not a blank egg
  add(new THREE.SphereGeometry(0.03, 16, 10), head, [-0.035, 0.022, 0.078], [1.2, 0.55, 0.7]); // brow ridge
  add(new THREE.SphereGeometry(0.03, 16, 10), head, [0.035, 0.022, 0.078], [1.2, 0.55, 0.7]);
  add(new THREE.SphereGeometry(0.026, 16, 10), head, [-0.05, -0.03, 0.068], [1, 0.8, 0.8]); // cheekbones
  add(new THREE.SphereGeometry(0.026, 16, 10), head, [0.05, -0.03, 0.068], [1, 0.8, 0.8]);
  add(new THREE.SphereGeometry(0.022, 12, 8), head, [0, -0.105, 0.06], [1.3, 0.8, 1]); // chin
  add(new THREE.SphereGeometry(0.014, 10, 8), head, [0, -0.07, 0.092], [2.2, 0.6, 0.6]); // lips
  // Short, neatly combed hair: a cap over the crown, fuller at the front
  add(new THREE.SphereGeometry(0.103, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), head, [0, 0.012, -0.004], [0.9, 1.08, 1.04]);
  add(new THREE.SphereGeometry(0.05, 20, 12), head, [0, 0.085, 0.045], [1.6, 0.6, 1.1]); // front sweep

  // Tailored suit: jacket skirt flaring over the hips, lapels, shirt collar and tie
  const skirt = new THREE.LatheGeometry([[0.172, 0.12], [0.18, 0.02], [0.19, -0.08], [0.2, -0.16]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  add(skirt, pelvis, [0, 0, 0], [1, 1, 0.66]);
  for (const s of [-1, 1]) {
    const lapel = new THREE.Shape();
    lapel.moveTo(0, 0); lapel.lineTo(s * 0.075, -0.02); lapel.lineTo(s * 0.03, -0.24); lapel.lineTo(0, -0.27); lapel.closePath();
    add(new THREE.ExtrudeGeometry(lapel, { depth: 0.012, bevelEnabled: false }), pelvis, [s * 0.012, 0.52, 0.11]);
  }
  const tie = new THREE.Shape();
  tie.moveTo(-0.012, 0); tie.lineTo(0.012, 0); tie.lineTo(0.022, -0.26); tie.lineTo(0, -0.29); tie.lineTo(-0.022, -0.26); tie.closePath();
  add(new THREE.ExtrudeGeometry(tie, { depth: 0.01, bevelEnabled: false }), pelvis, [0, 0.52, 0.118]);
  add(new THREE.TorusGeometry(0.055, 0.012, 8, 20, Math.PI), neck, [0, 0.0, 0.01], [1, 0.6, 1]).rotation.x = Math.PI / 2; // collar

  const limb = (side: -1 | 1): Limb => {
    // Arm
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.2, 0.45, 0);
    pelvis.add(shoulder);
    add(new THREE.CylinderGeometry(0.047, 0.038, 0.29, 20), shoulder, [side * 0.012, -0.15, 0]);
    const elbow = new THREE.Group();
    elbow.position.set(side * 0.018, -0.3, 0);
    shoulder.add(elbow);
    add(new THREE.SphereGeometry(0.038, 16, 12), elbow);
    add(new THREE.CylinderGeometry(0.037, 0.027, 0.26, 20), elbow, [0, -0.13, 0]);
    add(new THREE.CapsuleGeometry(0.028, 0.06, 6, 12), elbow, [0, -0.3, 0.008], [1, 1, 0.55]); // hand
    add(new THREE.CapsuleGeometry(0.009, 0.03, 4, 8), elbow, [side * -0.012, -0.29, 0.03], [1, 1, 1]); // thumb
    // Leg
    const hip = new THREE.Group();
    hip.position.set(side * 0.09, -0.03, 0);
    pelvis.add(hip);
    add(new THREE.CylinderGeometry(0.082, 0.06, 0.44, 22), hip, [0, -0.22, 0]);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);
    add(new THREE.SphereGeometry(0.052, 16, 12), knee);
    add(new THREE.CylinderGeometry(0.06, 0.05, 0.41, 22), knee, [0, -0.205, 0]);
        const ankle = new THREE.Group();
    ankle.position.y = -0.43;
    knee.add(ankle);
    add(new THREE.CapsuleGeometry(0.038, 0.13, 6, 12), ankle, [0, -0.03, 0.05], [1, 0.7, 1]).rotation.x = Math.PI / 2;
    return { hip, knee, shoulder, elbow };
  };
  const L = limb(-1);
  const R = limb(1);

  // Depth pre-pass: an invisible copy of the body writes depth first, so only the
  // outermost surface glows. The figure reads as one solid body, not overlapping parts.
  const depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true });
  const glowMeshes: THREE.Mesh[] = [];
  pelvis.traverse((o) => { if ((o as THREE.Mesh).isMesh) glowMeshes.push(o as THREE.Mesh); });
  for (const m of glowMeshes) {
    const d = new THREE.Mesh(m.geometry, depthMat);
    d.position.copy(m.position); d.rotation.copy(m.rotation); d.scale.copy(m.scale);
    d.renderOrder = 1;
    m.renderOrder = 2;
    m.parent!.add(d);
  }
  mat.depthFunc = THREE.LessEqualDepth;

  // Rising light particles around the figure
  const N = 260;
  const pos = new Float32Array(N * 3);
  const speed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.15 + Math.random() * 0.35;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.random() * 1.9;
    pos[i * 3 + 2] = Math.sin(a) * r;
    speed[i] = 0.15 + Math.random() * 0.4;
  }
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pmat = new THREE.PointsMaterial({ color: "#8ff7ff", size: 0.018, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  root.add(new THREE.Points(pgeo, pmat));

  // Projected floor ring
  const ringMat = new THREE.MeshBasicMaterial({ color: "#58eaff", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 48), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  root.add(ring);

  let phase = 0;
  /** walk: 0 = standing, 1 = full stride. */
  const update = (dt: number, time: number, walk: number, opacity: number) => {
    mat.uniforms.uTime.value = time;
    mat.uniforms.uOpacity.value = opacity;
    pmat.opacity = 0.7 * opacity;
    ringMat.opacity = 0.35 * opacity;
    root.visible = opacity > 0.01;
    phase += dt * 6.2 * walk;
    const s = Math.sin(phase);
    const legs = (l: Limb, ph: number) => {
      const v = Math.sin(phase + ph);
      l.hip.rotation.x = -0.42 * v * walk;
      l.knee.rotation.x = (0.08 + 0.75 * Math.max(0, Math.sin(phase + ph + 1.2))) * walk + 0.05;
      l.shoulder.rotation.x = 0.32 * v * walk;
      l.elbow.rotation.x = -0.18 - 0.25 * Math.max(0, -v) * walk;
      l.shoulder.rotation.z = 0.06 * (l === L ? -1 : 1);
    };
    legs(L, 0);
    legs(R, Math.PI);
    pelvis.position.y = 0.96 + Math.abs(s) * 0.025 * walk;
    pelvis.rotation.y = 0.06 * s * walk;
    head.rotation.y = -0.04 * s * walk;
    // idle breathing
    pelvis.scale.set(1, 1 + Math.sin(time * 1.6) * 0.004, 1);
    for (let i = 0; i < N; i++) {
      let y = pos[i * 3 + 1] + speed[i] * dt;
      if (y > 1.95) y = 0;
      pos[i * 3 + 1] = y;
    }
    pgeo.attributes.position.needsUpdate = true;
  };

  return { root, update };
}
