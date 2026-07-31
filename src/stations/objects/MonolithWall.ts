import * as THREE from 'three';

export function createMonolithWall(color: string): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, metalness: 0.9, roughness: 0.1 });

  // The monolith — tall dark slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6, 10, 0.5), mat);
  group.add(slab);

  // Narrow passage / crack with bright glow
  const crackLight = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 8),
    new THREE.MeshBasicMaterial({ color: '#ff4400', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  crackLight.position.z = 0.26;
  group.add(crackLight);

  // Smaller debris blocks floating nearby
  const debris: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(
      new THREE.BoxGeometry(0.5 + Math.random(), 0.5 + Math.random(), 0.3),
      mat.clone(),
    );
    d.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 3);
    d.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    group.add(d);
    debris.push(d);
  }

  const debrisBase = debris.map((mesh) => ({
    y: mesh.position.y,
    rotationX: mesh.rotation.x,
    rotationZ: mesh.rotation.z,
  }));
  (group as any).animParts = { crackLight, debris, debrisBase };
  return group;
}

export function animateMonolithWall(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  (parts.crackLight.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(time * 1.5) * 0.4;
  parts.debris.forEach((d: THREE.Mesh, i: number) => {
    const base = parts.debrisBase[i];
    d.position.y = base.y + Math.sin(time * 0.3 + i * 1.5) * 0.24;
    d.rotation.x = base.rotationX + time * 0.12;
    d.rotation.z = base.rotationZ + time * 0.06;
  });
}
