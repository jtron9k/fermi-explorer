import * as THREE from 'three';

export function createTelescopeArray(color: string): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, metalness: 0.7, roughness: 0.3 });

  // Array of 5 small satellite dishes
  const dishes: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const dish = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
    body.rotation.x = Math.PI;
    dish.add(body);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 4), mat);
    arm.position.y = 0.75;
    dish.add(arm);

    const angle = (i / 5) * Math.PI * 2;
    const dist = 3 + (i % 2) * 1.5;
    dish.position.set(Math.cos(angle) * dist, (Math.random() - 0.5) * 2, Math.sin(angle) * dist);
    group.add(dish);
    dishes.push(dish);
  }

  // Central hub
  const hub = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4 }),
  );
  group.add(hub);

  // Connection lines from hub to dishes
  const linesMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending });
  dishes.forEach(d => {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), d.position.clone()]);
    group.add(new THREE.Line(geo, linesMat));
  });

  (group as any).animParts = { dishes, hub };
  return group;
}

export function animateTelescopeArray(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.hub.rotation.y = time * 0.5;
  parts.dishes.forEach((d: THREE.Group, i: number) => {
    d.lookAt(Math.sin(time * 0.3 + i) * 10, Math.cos(time * 0.2 + i) * 5, -20);
  });
}
