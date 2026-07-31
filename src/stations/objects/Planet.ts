import * as THREE from 'three';

export function createPlanet(color: string): THREE.Group {
  const group = new THREE.Group();

  // Planet body
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(3, 32, 32),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.1, metalness: 0.2, roughness: 0.7 }),
  );
  group.add(planet);

  // Atmosphere glow
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(3.3, 32, 32),
    new THREE.MeshBasicMaterial({ color: '#55ccdd', transparent: true, opacity: 0.08, side: THREE.BackSide, blending: THREE.AdditiveBlending }),
  );
  group.add(atmo);

  // Thin ring (like a subtle Saturn ring)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4, 5.5, 64),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.15, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.x = Math.PI * 0.4;
  group.add(ring);

  // Small moon
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshStandardMaterial({ color: '#aaa', emissive: '#444', emissiveIntensity: 0.3 }),
  );
  group.add(moon);

  (group as any).animParts = { planet, moon, ring };
  return group;
}

export function animatePlanet(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.planet.rotation.y = time * 0.15;
  parts.moon.position.x = Math.cos(time * 0.4) * 5;
  parts.moon.position.z = Math.sin(time * 0.4) * 5;
  parts.moon.position.y = Math.sin(time * 0.4) * 1.5;
}
