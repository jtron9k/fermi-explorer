import * as THREE from 'three';
import { lerp } from '../utils/math';

const ACCENT = '#8af';
const COCKPIT_COLOR = '#b8e8ff';
const ENGINE_COLOR = '#5cf0ff';

const MAX_SPEED = 45;
const THRUST = 80;
const REVERSE_THRUST = 50;
const VERTICAL_THRUST = 64;
const YAW_RATE = 1.8; // rad/s
const DAMPING = 0.92;
const BANK_MAX = 0.5; // radians of visual Z-roll

export class Spaceship {
  group: THREE.Group;
  position: THREE.Vector3;
  heading: number; // yaw radians, 0 = +Z
  velocity: THREE.Vector3;
  frozen = false;

  private hullGroup: THREE.Group;
  private engineGlow: THREE.Mesh;
  private bank = 0;
  private pitch = 0;

  constructor() {
    this.group = new THREE.Group();
    this.position = new THREE.Vector3(0, 0, 0);
    this.heading = 0;
    this.velocity = new THREE.Vector3(0, 0, 0);

    this.hullGroup = new THREE.Group();
    this.group.add(this.hullGroup);

    // Hull — cone rotated to point along +Z
    const hullGeom = new THREE.ConeGeometry(0.6, 2.4, 12);
    const hullMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ACCENT),
      metalness: 0.4,
      roughness: 0.4,
      emissive: new THREE.Color(ACCENT),
      emissiveIntensity: 0.08,
    });
    const hull = new THREE.Mesh(hullGeom, hullMat);
    hull.rotation.x = Math.PI / 2; // point along +Z
    this.hullGroup.add(hull);

    // Wings — two flared boxes
    const wingGeom = new THREE.BoxGeometry(2.6, 0.1, 0.8);
    const wingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#446'),
      metalness: 0.5,
      roughness: 0.5,
      emissive: new THREE.Color(ACCENT),
      emissiveIntensity: 0.04,
    });
    const wing = new THREE.Mesh(wingGeom, wingMat);
    wing.position.set(0, -0.05, -0.1);
    this.hullGroup.add(wing);

    // Tail fin
    const finGeom = new THREE.BoxGeometry(0.08, 0.6, 0.7);
    const fin = new THREE.Mesh(finGeom, wingMat);
    fin.position.set(0, 0.35, -0.4);
    this.hullGroup.add(fin);

    // Cockpit — translucent emissive sphere
    const cockpitGeom = new THREE.SphereGeometry(0.4, 12, 10);
    const cockpitMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(COCKPIT_COLOR),
      transparent: true,
      opacity: 0.65,
      emissive: new THREE.Color(COCKPIT_COLOR),
      emissiveIntensity: 0.5,
      metalness: 0.1,
      roughness: 0.2,
    });
    const cockpit = new THREE.Mesh(cockpitGeom, cockpitMat);
    cockpit.position.set(0, 0.2, 0.25);
    cockpit.scale.set(1, 0.55, 1.1);
    this.hullGroup.add(cockpit);

    // Engine glow — additive sphere at tail
    const engineGeom = new THREE.SphereGeometry(0.35, 12, 10);
    const engineMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ENGINE_COLOR),
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.engineGlow = new THREE.Mesh(engineGeom, engineMat);
    this.engineGlow.position.set(0, 0, -1.25);
    this.hullGroup.add(this.engineGlow);

    // Outer glow shell (always-on faint aura)
    const auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT),
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(hullGeom.clone(), auraMat);
    aura.rotation.x = Math.PI / 2;
    aura.scale.setScalar(1.5);
    this.hullGroup.add(aura);

    this.syncTransform();
  }

  /** Place ship and set heading (radians). Records Y as spawn plane. */
  reset(pos: THREE.Vector3, heading: number) {
    this.position.copy(pos);
    this.heading = heading;
    this.velocity.set(0, 0, 0);
    this.bank = 0;
    this.pitch = 0;
    this.syncTransform();
  }

  /** Forward unit vector on the XZ plane, derived from heading. */
  forward(out = new THREE.Vector3()): THREE.Vector3 {
    out.set(Math.sin(this.heading), 0, Math.cos(this.heading));
    return out;
  }

  update(
    delta: number,
    keys: Record<string, boolean>,
    active: boolean,
    reduceMotion = false,
  ) {
    if (this.frozen || !active) {
      // Still damp visual bank back to 0 so the ship looks level when parked.
      this.bank = reduceMotion ? 0 : lerp(this.bank, 0, Math.min(1, delta * 4));
      this.pitch = reduceMotion ? 0 : lerp(this.pitch, 0, Math.min(1, delta * 4));
      (this.engineGlow.material as THREE.MeshBasicMaterial).opacity = 0.25;
      this.syncTransform();
      return;
    }

    // Input
    let yawInput = 0;
    if (keys['a']) yawInput += 1;
    if (keys['d']) yawInput -= 1;
    this.heading += yawInput * YAW_RATE * delta;

    const fwd = this.forward();
    let thrustInput = 0;
    if (keys['w']) thrustInput += 1;
    if (keys['s']) thrustInput -= 1;

    if (thrustInput > 0) {
      this.velocity.addScaledVector(fwd, THRUST * delta);
    } else if (thrustInput < 0) {
      this.velocity.addScaledVector(fwd, -REVERSE_THRUST * delta);
    }

    let verticalInput = 0;
    if (keys[' '] || keys['e']) verticalInput += 1;
    if (keys['shift'] || keys['q']) verticalInput -= 1;
    this.velocity.y += verticalInput * VERTICAL_THRUST * delta;

    // Damping (per-frame, delta-scaled so it's stable)
    const damp = Math.pow(DAMPING, delta * 60);
    this.velocity.multiplyScalar(damp);

    // Clamp speed
    const speed = this.velocity.length();
    if (speed > MAX_SPEED) this.velocity.multiplyScalar(MAX_SPEED / speed);

    // Integrate
    this.position.addScaledVector(this.velocity, delta);

    // Visual bank toward yaw input (banks INTO the turn)
    const targetBank = yawInput * BANK_MAX;
    this.bank = reduceMotion ? 0 : lerp(this.bank, targetBank, Math.min(1, delta * 5));
    this.pitch = reduceMotion
      ? 0
      : lerp(this.pitch, -verticalInput * 0.22, Math.min(1, delta * 5));

    // Engine glow pulse responds to thrust
    const basePulse = reduceMotion ? 0.5 : 0.45 + 0.15 * Math.sin(performance.now() * 0.008);
    const boost = thrustInput > 0 ? 0.35 : 0;
    (this.engineGlow.material as THREE.MeshBasicMaterial).opacity = basePulse + boost;
    this.engineGlow.scale.setScalar(1 + (thrustInput > 0 ? 0.25 : 0));

    this.syncTransform();
  }

  private syncTransform() {
    this.group.position.copy(this.position);
    this.group.rotation.set(0, this.heading, 0);
    this.hullGroup.rotation.set(this.pitch, 0, this.bank);
  }
}
