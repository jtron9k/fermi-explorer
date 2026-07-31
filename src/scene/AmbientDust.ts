import * as THREE from 'three';

export class AmbientDust {
  mesh: THREE.Points;

  constructor(count = 800, spread = 200) {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.3,
      color: 0x4466aa,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(geo, mat);
    (this.mesh as any)._velocities = velocities;
    (this.mesh as any)._spread = spread;
  }

  update(_time: number) {
    const posAttr = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const velocities = (this.mesh as any)._velocities as Float32Array;
    const spread = (this.mesh as any)._spread as number;
    const half = spread / 2;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += velocities[i];
      positions[i + 1] += velocities[i + 1];
      positions[i + 2] += velocities[i + 2];

      if (Math.abs(positions[i]) > half) positions[i] *= -0.9;
      if (Math.abs(positions[i + 1]) > half) positions[i + 1] *= -0.9;
      if (Math.abs(positions[i + 2]) > half) positions[i + 2] *= -0.9;
    }
    posAttr.needsUpdate = true;
  }
}
