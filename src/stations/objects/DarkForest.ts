import * as THREE from 'three';

export function createDarkForest(color: string): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, metalness: 0.5, roughness: 0.4 });

  // Abstract "trees" — tall thin pillars
  const pillars: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const h = 3 + Math.random() * 6;
    const r = 0.1 + Math.random() * 0.15;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.5, h, 6), mat);
    const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 2 + Math.random() * 3;
    pillar.position.set(Math.cos(angle) * dist, h / 2 - 3, Math.sin(angle) * dist);
    group.add(pillar);
    pillars.push(pillar);
  }

  // Eerie glowing eyes (pairs of tiny spheres)
  const eyes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#ff3366', blending: THREE.AdditiveBlending });
    const angle = Math.random() * Math.PI * 2;
    const dist = 1 + Math.random() * 3;
    const y = Math.random() * 3 - 1;
    for (let side = -1; side <= 1; side += 2) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      eye.position.set(Math.cos(angle) * dist + side * 0.15, y, Math.sin(angle) * dist);
      group.add(eye);
      eyes.push(eye);
    }
  }

  (group as any).animParts = { pillars, eyes };
  return group;
}

export function animateDarkForest(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.eyes.forEach((eye: THREE.Mesh, i: number) => {
    (eye.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(time * 0.8 + i * 2) * 0.7;
  });
}
