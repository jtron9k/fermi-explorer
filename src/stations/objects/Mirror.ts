import * as THREE from 'three';

export function createMirror(color: string): THREE.Group {
  const group = new THREE.Group();

  // Reflective surface — flat disc
  const mirror = new THREE.Mesh(
    new THREE.CircleGeometry(3, 64),
    new THREE.MeshStandardMaterial({ color: '#ccccdd', emissive: color, emissiveIntensity: 0.1, metalness: 1.0, roughness: 0.0, side: THREE.DoubleSide }),
  );
  group.add(mirror);

  // Frame ring
  const frame = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.1, 8, 64),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 }),
  );
  group.add(frame);

  // Fracture lines on the mirror surface
  const fractures: THREE.Line[] = [];
  for (let i = 0; i < 6; i++) {
    const points = [];
    const angle = (i / 6) * Math.PI * 2;
    points.push(new THREE.Vector3(0, 0, 0.01));
    const steps = 3 + Math.floor(Math.random() * 3);
    let x = 0, y = 0;
    for (let s = 0; s < steps; s++) {
      x += Math.cos(angle + (Math.random() - 0.5) * 0.5) * 0.8;
      y += Math.sin(angle + (Math.random() - 0.5) * 0.5) * 0.8;
      points.push(new THREE.Vector3(x, y, 0.01));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.15 }));
    group.add(line);
    fractures.push(line);
  }

  (group as any).animParts = { mirror, fractures };
  return group;
}

export function animateMirror(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  group.rotation.y = Math.sin(time * 0.2) * 0.3;
  group.rotation.x = Math.sin(time * 0.15) * 0.1;
  parts.fractures.forEach((f: THREE.Line, i: number) => {
    (f.material as THREE.LineBasicMaterial).opacity = 0.1 + Math.sin(time * 0.5 + i) * 0.1;
  });
}
