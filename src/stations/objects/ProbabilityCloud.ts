import * as THREE from 'three';

export function createProbabilityCloud(color: string): THREE.Group {
  const group = new THREE.Group();
  const count = 500;
  const positions = new Float32Array(count * 3);

  // Gaussian distribution
  for (let i = 0; i < count; i++) {
    const u1 = Math.random(), u2 = Math.random();
    const r = Math.sqrt(-2 * Math.log(u1));
    const theta = 2 * Math.PI * u2;
    positions[i * 3] = r * Math.cos(theta) * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * r * 2;
    positions[i * 3 + 2] = r * Math.sin(theta) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.15,
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  group.add(points);

  // Thin wireframe sphere showing the "boundary"
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(3, 16, 16),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.1 }),
  );
  group.add(shell);

  (group as any).animParts = { points, shell };
  return group;
}

export function animateProbabilityCloud(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.points.rotation.y = time * 0.1;
  parts.points.rotation.x = Math.sin(time * 0.15) * 0.2;
  parts.shell.rotation.y = -time * 0.05;
}
