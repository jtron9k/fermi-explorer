import * as THREE from 'three';

export function createRadioDish(color: string): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, metalness: 0.8, roughness: 0.2 });

  // Parabolic dish (half sphere)
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(3, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.1, metalness: 0.9, roughness: 0.1, side: THREE.DoubleSide }),
  );
  dish.rotation.x = Math.PI;
  group.add(dish);

  // Support struts
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4, 4), mat);
    strut.position.set(Math.cos(angle) * 1.5, 2, Math.sin(angle) * 1.5);
    strut.lookAt(0, 0, 0);
    group.add(strut);
  }

  // Receiver at focal point
  const receiver = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ffdd44', blending: THREE.AdditiveBlending }),
  );
  receiver.position.y = 3;
  group.add(receiver);

  // Scanning beam
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.5, 6, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  beam.position.y = 6;
  group.add(beam);

  (group as any).animParts = { receiver, beam, dish };
  return group;
}

export function animateRadioDish(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  group.rotation.y = Math.sin(time * 0.2) * 0.5;
  (parts.beam.material as THREE.MeshBasicMaterial).opacity = 0.05 + Math.sin(time * 3) * 0.05;
  parts.receiver.scale.setScalar(1 + Math.sin(time * 4) * 0.2);
}
