import * as THREE from 'three';

export class ParticleRing {
  mesh: THREE.Points;
  private count: number;

  constructor(color: string, radius = 5, count = 200) {
    this.count = count;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = radius + (Math.random() - 0.5) * 2;
      const y = (Math.random() - 0.5) * 2;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * r;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.3,
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(geo, mat);
    (this.mesh as any)._phases = phases;
    (this.mesh as any)._radius = radius;
  }

  update(time: number) {
    this.mesh.rotation.y = time * 0.15;
    // Gentle vertical oscillation
    const posAttr = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const phases = (this.mesh as any)._phases as Float32Array;
    for (let i = 0; i < this.count; i++) {
      positions[i * 3 + 1] = Math.sin(time * 0.5 + phases[i]) * 1.5;
    }
    posAttr.needsUpdate = true;
  }
}
