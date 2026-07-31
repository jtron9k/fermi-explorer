import * as THREE from 'three';
import { easeInOutCubic } from '../utils/math';
import type { Spaceship } from '../ship/Spaceship';

export type CameraMode = 'orbit' | 'fly';

export class CameraController {
  camera: THREE.PerspectiveCamera;
  private spherical = new THREE.Spherical(100, Math.PI / 2, 0);
  private target = new THREE.Vector3(0, 0, 0);
  private isDragging = false;
  private lastMouse = { x: 0, y: 0 };
  private lastPinchDistance: number | null = null;
  private _keys: Record<string, boolean> = {};

  // Mode
  private _mode: CameraMode = 'orbit';

  // Chase-cam state (fly mode)
  private chaseDistance = 18;
  private chaseHeight = 6;
  private chaseInitialized = false;

  // Click-to-move animation
  private isTransitioning = false;
  private transitionStart = new THREE.Vector3();
  private transitionEnd = new THREE.Vector3();
  private transitionLookAt = new THREE.Vector3();
  private transitionProgress = 0;
  private transitionDuration = 2.0;
  private onTransitionComplete?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.updateCameraFromSpherical();
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Interactive three-dimensional map of Fermi paradox signals');

    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        canvas.focus({ preventScroll: true });
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    });
    canvas.addEventListener('mousemove', (e) => {
      if (!this.isDragging || this.isTransitioning || this._mode !== 'orbit') return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.spherical.theta -= dx * 0.005;
      this.spherical.phi = Math.max(0.2, Math.min(Math.PI - 0.2, this.spherical.phi + dy * 0.005));
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('mouseup', () => { this.isDragging = false; });
    window.addEventListener('mouseup', () => { this.isDragging = false; });
    canvas.addEventListener('wheel', (e) => {
      if (this.isTransitioning) return;
      e.preventDefault();
      if (this._mode === 'fly') {
        this.chaseDistance = Math.max(10, Math.min(40, this.chaseDistance + e.deltaY * 0.02));
      } else {
        this.spherical.radius = Math.max(20, Math.min(200, this.spherical.radius + e.deltaY * 0.1));
      }
    }, { passive: false });

    // Touch support
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        this.lastPinchDistance = null;
      } else if (e.touches.length === 2) {
        this.isDragging = false;
        this.lastPinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
      }
    });
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && this.lastPinchDistance !== null) {
        e.preventDefault();
        const pinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        const delta = this.lastPinchDistance - pinchDistance;
        if (this._mode === 'fly') {
          this.chaseDistance = Math.max(10, Math.min(40, this.chaseDistance + delta * 0.08));
        } else {
          this.spherical.radius = Math.max(20, Math.min(200, this.spherical.radius + delta * 0.25));
        }
        this.lastPinchDistance = pinchDistance;
        return;
      }
      if (!this.isDragging || this.isTransitioning || this._mode !== 'orbit' || e.touches.length !== 1) return;
      e.preventDefault();
      const dx = e.touches[0].clientX - this.lastMouse.x;
      const dy = e.touches[0].clientY - this.lastMouse.y;
      this.spherical.theta -= dx * 0.005;
      this.spherical.phi = Math.max(0.2, Math.min(Math.PI - 0.2, this.spherical.phi + dy * 0.005));
      this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: false });
    canvas.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) this.lastPinchDistance = null;
      if (e.touches.length === 0) this.isDragging = false;
    });

    // WASD + misc keys
    window.addEventListener('keydown', (e) => {
      const activeElement = document.activeElement;
      const worldHasFocus = activeElement === canvas || activeElement === document.body;
      if (worldHasFocus) this._keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => { this._keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => {
      this._keys = {};
      this.isDragging = false;
      this.lastPinchDistance = null;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    });
  }

  get keys(): Record<string, boolean> { return this._keys; }
  get mode(): CameraMode { return this._mode; }
  get transitioning() { return this.isTransitioning; }

  setVirtualKey(key: string, pressed: boolean) {
    this._keys[key.toLowerCase()] = pressed;
  }

  clearInput() {
    this._keys = {};
  }

  setOrbitView(position: THREE.Vector3, lookAt: THREE.Vector3) {
    this._mode = 'orbit';
    this.isTransitioning = false;
    this.target.copy(lookAt);
    this.camera.position.copy(position);
    this.camera.lookAt(lookAt);
    this.spherical.setFromVector3(position.clone().sub(lookAt));
  }

  private updateCameraFromSpherical() {
    const pos = new THREE.Vector3().setFromSpherical(this.spherical).add(this.target);
    this.camera.position.copy(pos);
    this.camera.lookAt(this.target);
  }

  transitionTo(position: THREE.Vector3, lookAt: THREE.Vector3, duration = 2.0, onComplete?: () => void) {
    this.isTransitioning = true;
    this.transitionStart.copy(this.camera.position);
    this.transitionEnd.copy(position);
    this.transitionLookAt.copy(lookAt);
    this.transitionProgress = 0;
    this.transitionDuration = duration;
    this.onTransitionComplete = onComplete;
  }

  returnToOrbit() {
    if (this.isTransitioning) this.target.copy(this.transitionLookAt);
    this.isTransitioning = false;
    // Recalculate spherical from current camera position
    const offset = this.camera.position.clone().sub(this.target);
    this.spherical.setFromVector3(offset);
  }

  /** Enter fly mode: caller should have positioned the ship already. */
  enterFlyMode(_ship: Spaceship) {
    this._mode = 'fly';
    this.chaseInitialized = false;
  }

  /** Force the chase cam to snap to its ideal position on the next updateFly. */
  resetChaseFollow() {
    this.chaseInitialized = false;
  }

  /** Exit fly mode, setting orbit target to ship's current position. */
  exitFlyMode(ship: Spaceship) {
    this._mode = 'orbit';
    this.target.copy(ship.position);
    const offset = this.camera.position.clone().sub(this.target);
    this.spherical.setFromVector3(offset);
    // Clamp radius into orbit range
    this.spherical.radius = Math.max(20, Math.min(200, this.spherical.radius));
  }

  update(delta: number) {
    if (this.isTransitioning) {
      this.transitionProgress += delta / this.transitionDuration;
      if (this.transitionProgress >= 1) {
        this.transitionProgress = 1;
        this.isTransitioning = false;
        this.camera.position.copy(this.transitionEnd);
        this.camera.lookAt(this.transitionLookAt);
        // Update spherical/target to match new position
        this.target.copy(this.transitionLookAt);
        const offset = this.transitionEnd.clone().sub(this.target);
        this.spherical.setFromVector3(offset);
        this.onTransitionComplete?.();
        return;
      }
      const t = easeInOutCubic(this.transitionProgress);
      this.camera.position.lerpVectors(this.transitionStart, this.transitionEnd, t);
      this.camera.lookAt(this.transitionLookAt);
      return;
    }

    if (this._mode !== 'orbit') return;

    // WASD movement (orbit mode only)
    const speed = 40 * delta;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0));

    if (this._keys['w']) this.target.addScaledVector(forward, speed);
    if (this._keys['s']) this.target.addScaledVector(forward, -speed);
    if (this._keys['a']) this.target.addScaledVector(right, -speed);
    if (this._keys['d']) this.target.addScaledVector(right, speed);

    this.updateCameraFromSpherical();
  }

  /** Fly-mode camera follow. Call instead of update() when in fly mode. */
  updateFly(delta: number, ship: Spaceship) {
    if (this.isTransitioning) {
      // Allow an existing transition (e.g. station auto-open) to finish first.
      this.update(delta);
      return;
    }

    // Desired position: behind and above the ship, in ship's local frame.
    const fwd = ship.forward();
    const desired = ship.position.clone()
      .addScaledVector(fwd, -this.chaseDistance)
      .add(new THREE.Vector3(0, this.chaseHeight, 0));

    if (!this.chaseInitialized) {
      this.camera.position.copy(desired);
      this.chaseInitialized = true;
    } else {
      // Frame-rate-independent smoothing
      const smooth = 1 - Math.pow(0.001, delta); // ~ease factor
      this.camera.position.lerp(desired, smooth * 0.9);
    }

    // Look a bit ahead of the ship for stability
    const lookAt = ship.position.clone().addScaledVector(fwd, 4);
    this.camera.lookAt(lookAt);
  }

  /** Compute a chase-cam position ahead of time (used when entering fly mode). */
  chaseCamPositionFor(ship: Spaceship, out = new THREE.Vector3()): THREE.Vector3 {
    const fwd = ship.forward();
    out.copy(ship.position)
      .addScaledVector(fwd, -this.chaseDistance)
      .add(new THREE.Vector3(0, this.chaseHeight, 0));
    return out;
  }
}
