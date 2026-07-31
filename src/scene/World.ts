import * as THREE from 'three';
import { StarField } from './StarField';
import { AmbientDust } from './AmbientDust';

export class World {
  scene: THREE.Scene;
  starField: StarField;
  dust: AmbientDust;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x020208);
    this.scene.fog = new THREE.FogExp2(0x020208, 0.003);

    const ambient = new THREE.AmbientLight(0x222244, 0.5);
    this.scene.add(ambient);

    const point = new THREE.PointLight(0x4466aa, 0.8, 300);
    point.position.set(0, 50, 0);
    this.scene.add(point);

    this.starField = new StarField(3000, 500);
    this.scene.add(this.starField.mesh);

    this.dust = new AmbientDust(600, 200);
    this.scene.add(this.dust.mesh);
  }

  update(time: number) {
    this.starField.update(time);
    this.dust.update(time);
  }
}
