import * as THREE from 'three';
import { SectionDef } from '../content/sections';
import { ParticleRing } from './effects/ParticleRing';
import { createGlow, createGlowMaterial } from './effects/GlowEffect';

export class Station {
  group: THREE.Group;
  def: SectionDef;
  particleRing: ParticleRing;
  private animateFn: (group: THREE.Group, time: number) => void;
  private objectGroup: THREE.Group;
  private glowMeshes: THREE.Mesh[] = [];
  private readonly glowMaterial: THREE.MeshBasicMaterial;
  private isActive = false;
  private isHovered = false;
  private isVisited = false;
  private activeIntensity = 0;
  private readonly worldPosition = new THREE.Vector3();
  private readonly screenPosition = new THREE.Vector3();
  private labelVisible = false;
  private lastLabelTransform = '';
  private lastDistanceOpacity = '';

  // For raycasting — a bounding sphere mesh
  hitSphere: THREE.Mesh;
  interactionRadius: number;

  // Label element
  labelEl: HTMLButtonElement;

  constructor(def: SectionDef, objectGroup: THREE.Group, animateFn: (group: THREE.Group, time: number) => void) {
    this.def = def;
    this.objectGroup = objectGroup;
    this.animateFn = animateFn;

    this.group = new THREE.Group();
    this.group.position.set(...def.position);
    this.group.add(objectGroup);
    this.glowMaterial = createGlowMaterial(def.glowColor);

    // Particle ring
    this.particleRing = new ParticleRing(def.accentColor, 6, 250);
    this.group.add(this.particleRing.mesh);

    // Capture the visible bounds before adding effect geometry. Large galaxies and
    // arrays need a click target that covers the object users can actually see.
    const bounds = new THREE.Box3().setFromObject(objectGroup);
    const boundingSphere = bounds.getBoundingSphere(new THREE.Sphere());

    // Glow on all mesh children. Attach each shell to its source mesh so nested
    // transforms, scale, and animation remain aligned.
    const sourceMeshes: THREE.Mesh[] = [];
    objectGroup.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        sourceMeshes.push(child);
      }
    });
    sourceMeshes.forEach((source) => {
      const glow = createGlow(source.geometry, this.glowMaterial, 1.4);
      source.add(glow);
      this.glowMeshes.push(glow);
    });

    // Invisible hit sphere for raycasting
    const hitRadius = Math.max(8, boundingSphere.radius * 1.15);
    this.interactionRadius = hitRadius;
    this.hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(hitRadius, 12, 10),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
    );
    this.hitSphere.position.copy(boundingSphere.center);
    this.group.add(this.hitSphere);
    (this.hitSphere as any).stationId = def.id;

    // Create label element
    this.labelEl = document.createElement('button');
    this.labelEl.type = 'button';
    this.labelEl.className = 'station-label';
    this.labelEl.textContent = def.shortTitle;
    this.labelEl.dataset.stationId = def.id;
    this.labelEl.setAttribute('aria-label', `Open signal ${def.ordinal}: ${def.shortTitle}`);
    this.labelEl.setAttribute('aria-hidden', 'true');
    this.labelEl.hidden = true;
    this.labelEl.tabIndex = -1;
    this.labelEl.title = def.takeaway;
    this.labelEl.style.setProperty('--station-color', def.accentColor);
    this.labelEl.style.setProperty('--station-glow', `${def.primaryColor}66`);
  }

  setActive(active: boolean) {
    this.isActive = active;
    this.labelEl.classList.toggle('active', active);
    if (active) this.labelEl.setAttribute('aria-current', 'true');
    else this.labelEl.removeAttribute('aria-current');
  }

  setHovered(hovered: boolean) {
    this.isHovered = hovered;
    this.labelEl.classList.toggle('hovered', hovered);
  }

  setVisited(visited: boolean) {
    this.isVisited = visited;
    this.labelEl.classList.toggle('visited', visited);
    this.labelEl.setAttribute(
      'aria-label',
      `Open signal ${this.def.ordinal}: ${this.def.shortTitle}${this.isVisited ? ', explored' : ''}`,
    );
  }

  update(
    time: number,
    camera: THREE.PerspectiveCamera,
    overlayEl: HTMLElement,
    reduceMotion = false,
    showLabel = true,
  ) {
    this.animateFn(this.objectGroup, time);
    this.particleRing.update(time);

    // Smooth intensity transition
    const target = this.isActive ? 1 : this.isHovered ? 0.45 : 0;
    this.activeIntensity = reduceMotion
      ? target
      : this.activeIntensity + (target - this.activeIntensity) * 0.05;

    // Glow shells are removed from the draw list while idle. All shells in a
    // station share their source geometry and one material.
    const glowOpacity = this.activeIntensity * 0.3;
    this.glowMaterial.opacity = glowOpacity;
    this.glowMeshes.forEach((glow) => {
      glow.visible = glowOpacity > 0.005;
    });

    // Update label screen position
    this.group.getWorldPosition(this.worldPosition);
    this.worldPosition.y += 7; // above the station

    const distance = camera.position.distanceTo(this.worldPosition);
    this.screenPosition.copy(this.worldPosition).project(camera);
    const x = (this.screenPosition.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-this.screenPosition.y * 0.5 + 0.5) * window.innerHeight;
    const inViewport =
      this.screenPosition.z > -1 &&
      this.screenPosition.z < 1 &&
      this.screenPosition.x > -1.12 &&
      this.screenPosition.x < 1.12 &&
      this.screenPosition.y > -1.12 &&
      this.screenPosition.y < 1.12;
    const maxLabelDistance = this.def.zone === 'beyond' ? 240 : 175;
    const visible =
      showLabel &&
      inViewport &&
      distance < maxLabelDistance;

    if (visible) {
      if (!this.labelEl.parentElement) overlayEl.appendChild(this.labelEl);
      if (!this.labelVisible) {
        this.labelVisible = true;
        this.labelEl.hidden = false;
        this.labelEl.setAttribute('aria-hidden', 'false');
        this.labelEl.tabIndex = 0;
      }

      const roundedX = Math.round(x * 2) / 2;
      const roundedY = Math.round(y * 2) / 2;
      const transform =
        `translate3d(${roundedX}px, ${roundedY}px, 0) translate(-50%, -50%)`;
      if (transform !== this.lastLabelTransform) {
        this.lastLabelTransform = transform;
        this.labelEl.style.transform = transform;
      }

      const distanceOpacity = THREE.MathUtils
        .clamp(1.25 - distance / maxLabelDistance, 0.28, 1)
        .toFixed(3);
      if (distanceOpacity !== this.lastDistanceOpacity) {
        this.lastDistanceOpacity = distanceOpacity;
        this.labelEl.style.setProperty('--station-distance-opacity', distanceOpacity);
      }
    } else if (this.labelVisible) {
      this.labelVisible = false;
      this.labelEl.hidden = true;
      this.labelEl.setAttribute('aria-hidden', 'true');
      this.labelEl.tabIndex = -1;
    }
  }
}
