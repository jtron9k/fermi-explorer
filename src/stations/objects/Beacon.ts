import * as THREE from 'three';

export function createBeacon(color: string): THREE.Group {
  const group = new THREE.Group();

  // Central pillar
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.5, 6, 8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, metalness: 0.6, roughness: 0.3 }),
  );
  group.add(pillar);

  // Light orb at top
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 32),
    new THREE.MeshBasicMaterial({ color: '#ffffff', blending: THREE.AdditiveBlending }),
  );
  orb.position.y = 4;
  group.add(orb);

  // Glow sphere
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(2, 16, 16),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending }),
  );
  glow.position.y = 4;
  group.add(glow);

  // Rotating light beams
  const beams: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 15),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    beam.position.y = 4;
    beam.rotation.y = (i / 4) * Math.PI;
    group.add(beam);
    beams.push(beam);
  }

  // Multi-colored ring segments (represents all sections converging)
  const colors = ['#d4a053', '#00cc88', '#6688cc', '#cc3300', '#2288aa', '#7733aa', '#ccaa00', '#dd44aa', '#3344aa', '#888899', '#00aacc', '#aa88ff'];
  colors.forEach((c, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.08, 4, 8, Math.PI / 6),
      new THREE.MeshBasicMaterial({ color: c, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5 }),
    );
    arc.rotation.z = (i / 12) * Math.PI * 2;
    arc.position.y = -1;
    group.add(arc);
  });

  (group as any).animParts = { orb, glow, beams };
  return group;
}

export function animateBeacon(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  const pulse = 1 + Math.sin(time * 2) * 0.2;
  parts.orb.scale.setScalar(pulse);
  parts.glow.scale.setScalar(pulse * 1.5);
  parts.beams.forEach((b: THREE.Mesh, i: number) => {
    b.rotation.y = time * 0.3 + (i / 4) * Math.PI;
  });
}
