import * as THREE from 'three';

export function createRadioTower(color: string): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, metalness: 0.8, roughness: 0.3 });

  // Main tower pole
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 8, 8), mat);
  pole.position.y = 0;
  group.add(pole);

  // Cross beams
  for (let i = 0; i < 3; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 0.1), mat);
    beam.position.y = -2 + i * 2.5;
    group.add(beam);
    const beam2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3), mat);
    beam2.position.y = -2 + i * 2.5;
    group.add(beam2);
  }

  // Antenna tip — glowing sphere
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#fff', emissive: color, emissiveIntensity: 1.0 }),
  );
  tip.position.y = 4.5;
  group.add(tip);

  // Pulsing ring at top
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.05, 8, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending }),
  );
  ring.position.y = 4.5;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  (group as any).animParts = { tip, ring };
  return group;
}

export function animateRadioTower(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.ring.scale.setScalar(1 + Math.sin(time * 2) * 0.3);
  (parts.ring.material as THREE.MeshBasicMaterial).opacity = 0.2 + Math.sin(time * 2) * 0.2;
  (parts.tip.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(time * 3) * 0.5;
}
