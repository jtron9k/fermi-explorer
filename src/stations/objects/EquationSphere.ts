import * as THREE from 'three';

export function createEquationSphere(color: string): THREE.Group {
  const group = new THREE.Group();

  // Central translucent sphere
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(2, 32, 32),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, transparent: true, opacity: 0.3, wireframe: true }),
  );
  group.add(core);

  // Orbiting "equation" elements — small glowing boxes
  const orbiters: THREE.Mesh[] = [];
  const orbitMat = new THREE.MeshBasicMaterial({ color, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 7; i++) {
    const size = 0.2 + Math.random() * 0.3;
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 2, size), orbitMat);
    group.add(box);
    orbiters.push(box);
  }

  (group as any).animParts = { core, orbiters };
  return group;
}

export function animateEquationSphere(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.core.rotation.y = time * 0.2;
  parts.core.rotation.x = time * 0.1;

  parts.orbiters.forEach((orb: THREE.Mesh, i: number) => {
    const angle = time * 0.4 + (i / 7) * Math.PI * 2;
    const r = 3.2 + Math.sin(time * 0.3 + i) * 0.5;
    const tilt = (i / 7) * Math.PI * 0.5;
    orb.position.x = Math.cos(angle) * r;
    orb.position.y = Math.sin(angle + tilt) * r * 0.4;
    orb.position.z = Math.sin(angle) * r;
    orb.rotation.z = time + i;
  });
}
