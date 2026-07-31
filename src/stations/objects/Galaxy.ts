import * as THREE from 'three';

// =============================================================================
// Shared particle helpers
// =============================================================================

interface PointSet {
  positions: Float32Array;
  sizes: Float32Array;
}

function makePoints(p: PointSet, color: string, opacity = 0.85): THREE.Points {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(p.positions, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(p.sizes, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      attribute float size;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (200.0 / -mvPos.z);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d) * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geo, mat);
}

function spiralStars(count: number, radius: number, arms: number, twist: number, thickness: number): PointSet {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.6) * radius;
    const arm = Math.floor(Math.random() * arms);
    const baseAngle = (arm / arms) * Math.PI * 2;
    const swirl = (r / radius) * twist;
    const angle = baseAngle + swirl + (Math.random() - 0.5) * 0.55;
    const y = (Math.random() - 0.5) * thickness * (1 - r / radius * 0.7);
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * r;
    sizes[i] = 0.4 + Math.random() * 1.2;
  }
  return { positions, sizes };
}

function diskStars(count: number, radius: number, thickness: number): PointSet {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = Math.pow(Math.random(), 0.5) * radius;
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * thickness * (1 - r / radius * 0.7);
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * r;
    sizes[i] = 0.3 + Math.random() * 1.0;
  }
  return { positions, sizes };
}

function ringStars(count: number, innerR: number, outerR: number, thickness: number): PointSet {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = innerR + Math.random() * (outerR - innerR);
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * thickness;
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * r;
    sizes[i] = 0.4 + Math.random() * 1.0;
  }
  return { positions, sizes };
}

function ellipsoidStars(count: number, rx: number, ry: number, rz: number): PointSet {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.acos(2 * Math.random() - 1);
    const r = Math.pow(Math.random(), 0.4);
    positions[i * 3] = rx * r * Math.sin(v) * Math.cos(u);
    positions[i * 3 + 1] = ry * r * Math.cos(v);
    positions[i * 3 + 2] = rz * r * Math.sin(v) * Math.sin(u);
    sizes[i] = 0.4 + Math.random() * 1.0;
  }
  return { positions, sizes };
}

function irregularStars(count: number, radius: number): PointSet {
  // A few overlapping blobs at random offsets — no rotational symmetry
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const blobs: [number, number, number, number][] = [];
  const blobCount = 4 + Math.floor(Math.random() * 3);
  for (let b = 0; b < blobCount; b++) {
    blobs.push([
      (Math.random() - 0.5) * radius * 1.2,
      (Math.random() - 0.5) * radius * 0.5,
      (Math.random() - 0.5) * radius * 1.2,
      radius * (0.25 + Math.random() * 0.4),
    ]);
  }
  for (let i = 0; i < count; i++) {
    const blob = blobs[Math.floor(Math.random() * blobs.length)];
    const r = Math.pow(Math.random(), 0.5) * blob[3];
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = blob[0] + r * Math.sin(p) * Math.cos(t);
    positions[i * 3 + 1] = blob[1] + r * Math.cos(p) * 0.6;
    positions[i * 3 + 2] = blob[2] + r * Math.sin(p) * Math.sin(t);
    sizes[i] = 0.3 + Math.random() * 1.0;
  }
  return { positions, sizes };
}

function makeCore(color: string, radius: number, opacity = 0.7): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 24),
    new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
}

function makeHalo(color: string, radius: number, opacity = 0.12): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 24),
    new THREE.MeshBasicMaterial({
      color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
}

// =============================================================================
// 1. SpiralGalaxy — Panspermia
// =============================================================================
export function createSpiralGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const disk = new THREE.Group();
  disk.add(makePoints(spiralStars(2500, 12, 4, Math.PI * 2.5, 1.5), color));
  group.add(disk);
  const core = makeCore(color, 1.4);
  group.add(core);
  group.add(makeHalo(color, 3.5, 0.1));
  group.rotation.x = -0.3;
  (group as any).animParts = { disk, core };
  return group;
}
export function animateSpiralGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.disk.rotation.y = time * 0.04;
  p.core.scale.setScalar(1 + Math.sin(time * 0.5) * 0.1);
}

// =============================================================================
// 2. BarredSpiralGalaxy — Directed Panspermia
// =============================================================================
export function createBarredSpiralGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const disk = new THREE.Group();
  disk.add(makePoints(spiralStars(2200, 12, 2, Math.PI * 1.8, 1.4), color));
  // Central bar lying along +X
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(5, 0.5, 1.2),
    new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
  disk.add(bar);
  group.add(disk);
  const core = makeCore(color, 1.2);
  group.add(core);
  group.add(makeHalo(color, 3.0, 0.1));
  group.rotation.x = -0.4;
  (group as any).animParts = { disk, core };
  return group;
}
export function animateBarredSpiralGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.disk.rotation.y = time * 0.05;
  p.core.scale.setScalar(1 + Math.sin(time * 0.7) * 0.12);
}

// =============================================================================
// 3. IrregularGalaxy — Shadow Biosphere
// =============================================================================
export function createIrregularGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const cloud = makePoints(irregularStars(2000, 11), color, 0.7);
  group.add(cloud);
  // No bright core — diffuse irregulars often lack one. Two faint sub-cores.
  const sub1 = makeCore(color, 0.8, 0.4);
  sub1.position.set(3.5, 0.5, -2);
  group.add(sub1);
  const sub2 = makeCore(color, 0.6, 0.35);
  sub2.position.set(-2.5, -0.8, 3);
  group.add(sub2);
  (group as any).animParts = { cloud, sub1, sub2 };
  return group;
}
export function animateIrregularGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.cloud.rotation.y = time * 0.02;
  p.cloud.rotation.x = Math.sin(time * 0.15) * 0.08;
  p.sub1.scale.setScalar(1 + Math.sin(time * 0.9) * 0.15);
  p.sub2.scale.setScalar(1 + Math.sin(time * 1.1 + 1) * 0.15);
}

// =============================================================================
// 4. RingedGalaxy — Ocean Worlds  (Hoag's-Object-style)
// =============================================================================
export function createRingedGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const disk = new THREE.Group();
  disk.add(makePoints(ringStars(1800, 7, 11, 0.6), color));
  group.add(disk);
  // Solid translucent ring overlay
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(7.5, 10.5, 96, 1),
    new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.18, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
  ring.rotation.x = Math.PI / 2;
  disk.add(ring);
  // Small bright core, gap in between
  const core = makeCore(color, 1.6, 0.85);
  group.add(core);
  group.add(makeHalo(color, 2.2, 0.18));
  group.rotation.x = -0.5;
  (group as any).animParts = { disk, core };
  return group;
}
export function animateRingedGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.disk.rotation.y = time * 0.03;
  p.core.scale.setScalar(1 + Math.sin(time * 0.4) * 0.08);
}

// =============================================================================
// 5. EllipticalGalaxy — Atmospheric Biosignatures
// =============================================================================
export function createEllipticalGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const cloud = makePoints(ellipsoidStars(2400, 10, 6, 7), color, 0.75);
  group.add(cloud);
  const core = makeCore(color, 2.0, 0.55);
  group.add(core);
  group.add(makeHalo(color, 4.5, 0.1));
  group.rotation.z = 0.4;
  group.rotation.x = -0.2;
  (group as any).animParts = { cloud, core };
  return group;
}
export function animateEllipticalGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.cloud.rotation.y = time * 0.025;
  p.core.scale.setScalar(1 + Math.sin(time * 0.3) * 0.06);
}

// =============================================================================
// 6. LenticularGalaxy — Technosignatures (disk + bulge, no arms)
// =============================================================================
export function createLenticularGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const disk = new THREE.Group();
  disk.add(makePoints(diskStars(1800, 11, 0.8), color, 0.7));
  group.add(disk);
  // Pronounced central bulge
  const bulge = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 32, 32),
    new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
  bulge.scale.set(1, 0.7, 1);
  group.add(bulge);
  const core = makeCore(color, 1.0, 0.85);
  group.add(core);
  group.add(makeHalo(color, 4.0, 0.08));
  group.rotation.x = -0.45;
  (group as any).animParts = { disk, core, bulge };
  return group;
}
export function animateLenticularGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.disk.rotation.y = time * 0.045;
  p.core.scale.setScalar(1 + Math.sin(time * 0.6) * 0.08);
  p.bulge.scale.setScalar(1 + Math.sin(time * 0.4) * 0.04);
}

// =============================================================================
// 7. PeculiarGalaxy — 'Oumuamua  (distorted, with a tidal tail)
// =============================================================================
export function createPeculiarGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  // Main body — squashed elongated cloud
  const body = makePoints(ellipsoidStars(1600, 10, 1.2, 2.5), color, 0.8);
  group.add(body);
  // Tidal tail — curving stream of stars
  const tailCount = 700;
  const tailPos = new Float32Array(tailCount * 3);
  const tailSize = new Float32Array(tailCount);
  for (let i = 0; i < tailCount; i++) {
    const t = i / tailCount;
    const x = 6 + t * 12;
    const y = Math.sin(t * 3.5) * 1.2;
    const z = -Math.sin(t * 2.0) * 3.5 + (Math.random() - 0.5) * 1.0;
    tailPos[i * 3] = x + (Math.random() - 0.5) * 0.7;
    tailPos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.5;
    tailPos[i * 3 + 2] = z;
    tailSize[i] = 0.3 + Math.random() * 0.7;
  }
  const tail = makePoints({ positions: tailPos, sizes: tailSize }, color, 0.7);
  group.add(tail);
  const core = makeCore(color, 1.2, 0.7);
  core.position.x = -2.0;
  group.add(core);
  (group as any).animParts = { body, tail, core };
  return group;
}
export function animatePeculiarGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.body.rotation.z = Math.sin(time * 0.15) * 0.08;
  p.body.rotation.y = time * 0.03;
  p.tail.rotation.y = time * 0.03;
  p.core.scale.setScalar(1 + Math.sin(time * 0.8) * 0.1);
}

// =============================================================================
// 8. DwarfGalaxy — UAP  (small, sparse, low-luminosity)
// =============================================================================
export function createDwarfGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const cloud = makePoints(ellipsoidStars(700, 5, 4, 5), color, 0.65);
  group.add(cloud);
  // Very faint core
  const core = makeCore(color, 0.7, 0.35);
  group.add(core);
  group.add(makeHalo(color, 2.5, 0.06));
  (group as any).animParts = { cloud, core };
  return group;
}
export function animateDwarfGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.cloud.rotation.y = time * 0.018;
  // Flicker — UAP-appropriate intermittency
  const f = 0.65 + 0.35 * (Math.sin(time * 1.7) * 0.5 + 0.5) * (Math.sin(time * 0.4) * 0.5 + 0.5);
  (p.core.material as THREE.MeshBasicMaterial).opacity = f * 0.5;
}

// =============================================================================
// 9. SpiralPairGalaxy — Convergent Evolution  (two interacting spirals)
// =============================================================================
export function createSpiralPairGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  // Galaxy A
  const galA = new THREE.Group();
  galA.add(makePoints(spiralStars(1300, 7.5, 3, Math.PI * 2.0, 1.0), color));
  galA.add(makeCore(color, 0.9, 0.7));
  galA.position.set(-5.5, 1.0, 0);
  galA.rotation.x = -0.3;
  group.add(galA);
  // Galaxy B
  const galB = new THREE.Group();
  galB.add(makePoints(spiralStars(1100, 6.5, 3, -Math.PI * 1.8, 0.9), color));
  galB.add(makeCore(color, 0.85, 0.7));
  galB.position.set(5.5, -1.0, 0);
  galB.rotation.x = -0.5;
  galB.rotation.z = 0.3;
  group.add(galB);
  // Bridging starstream
  const bridgeCount = 350;
  const bridgePos = new Float32Array(bridgeCount * 3);
  const bridgeSize = new Float32Array(bridgeCount);
  for (let i = 0; i < bridgeCount; i++) {
    const t = i / bridgeCount;
    bridgePos[i * 3] = -5.5 + t * 11 + (Math.random() - 0.5) * 0.8;
    bridgePos[i * 3 + 1] = 1.0 - 2.0 * t + (Math.random() - 0.5) * 0.5;
    bridgePos[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    bridgeSize[i] = 0.3 + Math.random() * 0.5;
  }
  const bridge = makePoints({ positions: bridgePos, sizes: bridgeSize }, color, 0.55);
  group.add(bridge);
  (group as any).animParts = { galA, galB, bridge };
  return group;
}
export function animateSpiralPairGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.galA.rotation.y = time * 0.05;
  p.galB.rotation.y = -time * 0.06;
  // Slow orbital wobble of the pair
  p.galA.position.y = 1.0 + Math.sin(time * 0.2) * 0.3;
  p.galB.position.y = -1.0 - Math.sin(time * 0.2) * 0.3;
}

// =============================================================================
// 10. AGNGalaxy — Postbiological Intelligence  (active galactic nucleus + jets)
// =============================================================================
export function createAGNGalaxy(color: string): THREE.Group {
  const group = new THREE.Group();
  const disk = new THREE.Group();
  disk.add(makePoints(diskStars(1700, 10, 0.7), color, 0.7));
  group.add(disk);
  // Bright accretion-disk-like core
  const core = makeCore(color, 1.6, 1.0);
  group.add(core);
  // Twin polar jets
  const jetGeo = new THREE.CylinderGeometry(0.15, 0.55, 9, 12, 1, true);
  const jetMat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, depthWrite: false,
  });
  const jetUp = new THREE.Mesh(jetGeo, jetMat);
  jetUp.position.y = 4.5;
  group.add(jetUp);
  const jetDn = new THREE.Mesh(jetGeo, jetMat);
  jetDn.position.y = -4.5;
  jetDn.rotation.x = Math.PI;
  group.add(jetDn);
  group.add(makeHalo(color, 3.2, 0.18));
  group.rotation.x = -0.35;
  (group as any).animParts = { disk, core, jetUp, jetDn };
  return group;
}
export function animateAGNGalaxy(group: THREE.Group, time: number) {
  const p = (group as any).animParts; if (!p) return;
  p.disk.rotation.y = time * 0.06;
  // Pulsing core simulates accretion variability
  const pulse = 1 + Math.sin(time * 1.2) * 0.18;
  p.core.scale.setScalar(pulse);
  // Jet flicker
  const jetPulse = 0.4 + Math.abs(Math.sin(time * 0.9)) * 0.4;
  (p.jetUp.material as THREE.MeshBasicMaterial).opacity = jetPulse;
  p.jetUp.scale.y = 0.85 + Math.sin(time * 1.5) * 0.2;
  p.jetDn.scale.y = 0.85 + Math.sin(time * 1.5 + Math.PI) * 0.2;
}
