import * as THREE from 'three';

export function createDysonSpheres(color: string): THREE.Group {
  const group = new THREE.Group();

  // Nested wireframe spheres of increasing size
  const spheres: THREE.Mesh[] = [];
  const radii = [1.5, 2.5, 3.8];
  radii.forEach((r, i) => {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(r, 16 + i * 4, 16 + i * 4),
      new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.25 - i * 0.05, blending: THREE.AdditiveBlending }),
    );
    group.add(sphere);
    spheres.push(sphere);
  });

  // Central "star"
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 32, 32),
    new THREE.MeshBasicMaterial({ color: '#ffaa44', blending: THREE.AdditiveBlending }),
  );
  group.add(star);

  // Star glow
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff8833', transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending }),
  );
  group.add(glow);

  (group as any).animParts = { spheres, star, glow };
  return group;
}

export function animateDysonSpheres(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.spheres.forEach((s: THREE.Mesh, i: number) => {
    s.rotation.x = time * (0.05 + i * 0.03) * (i % 2 === 0 ? 1 : -1);
    s.rotation.y = time * (0.08 + i * 0.02);
  });
  const pulse = 1 + Math.sin(time * 1.5) * 0.1;
  parts.star.scale.setScalar(pulse);
  parts.glow.scale.setScalar(pulse * 1.3);
}
