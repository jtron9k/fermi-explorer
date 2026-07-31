import * as THREE from 'three';

export function createTesseract(color: string): THREE.Group {
  const group = new THREE.Group();
  const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });

  // Inner cube
  const innerGeo = new THREE.BoxGeometry(2, 2, 2);
  const innerEdges = new THREE.EdgesGeometry(innerGeo);
  const innerLines = new THREE.LineSegments(innerEdges, edgeMat);
  group.add(innerLines);

  // Outer cube
  const outerGeo = new THREE.BoxGeometry(4, 4, 4);
  const outerEdges = new THREE.EdgesGeometry(outerGeo);
  const outerLines = new THREE.LineSegments(outerEdges, edgeMat.clone());
  group.add(outerLines);

  // Connecting lines between inner and outer vertices
  const connectGeo = new THREE.BufferGeometry();
  const connectPositions: number[] = [];
  const s1 = 1, s2 = 2;
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        connectPositions.push(x * s1, y * s1, z * s1, x * s2, y * s2, z * s2);
      }
    }
  }
  connectGeo.setAttribute('position', new THREE.Float32BufferAttribute(connectPositions, 3));
  const connectLines = new THREE.LineSegments(connectGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending }));
  group.add(connectLines);

  // Central glowing point
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ff88cc', blending: THREE.AdditiveBlending }),
  );
  group.add(core);

  (group as any).animParts = { innerLines, outerLines, connectLines, core };
  return group;
}

export function animateTesseract(group: THREE.Group, time: number) {
  const parts = (group as any).animParts;
  if (!parts) return;
  parts.innerLines.rotation.x = time * 0.3;
  parts.innerLines.rotation.y = time * 0.4;
  parts.outerLines.rotation.x = -time * 0.15;
  parts.outerLines.rotation.z = time * 0.2;
  parts.connectLines.rotation.y = time * 0.1;
  const s = 1 + Math.sin(time * 2) * 0.15;
  parts.core.scale.setScalar(s);
}
