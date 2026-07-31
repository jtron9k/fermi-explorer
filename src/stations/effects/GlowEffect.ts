import * as THREE from 'three';

export function createGlowMaterial(color: string): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

export function createGlow(
  geometry: THREE.BufferGeometry,
  material: THREE.MeshBasicMaterial,
  scale = 1.3,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.setScalar(scale);
  mesh.visible = false;
  return mesh;
}
