import { Sequencer } from './Sequencer';
import { DroneLayer } from './DroneLayer';
import { SectionAudioParams } from '../content/sections';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sequencer: Sequencer | null = null;
  private drone: DroneLayer | null = null;
  private currentSection: string | null = null;
  private currentParams: SectionAudioParams | null = null;
  private muted = false;
  private sectionRequest = 0;
  private startTimer: number | undefined;
  private stopTimer: number | undefined;

  async resume() {
    const initializedNow = this.ctx === null;
    this.initialize();
    if (!this.ctx || !this.drone) throw new Error('Web Audio could not initialize.');

    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.drone.fadeIn(4);

    if (initializedNow && this.currentSection && this.currentParams) {
      this.scheduleSection(this.currentParams, ++this.sectionRequest);
    }
  }

  async suspend() {
    if (this.ctx?.state === 'running') await this.ctx.suspend();
  }

  get isMuted() {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.08);
    }
  }

  playSection(sectionId: string, params: SectionAudioParams) {
    if (this.currentSection === sectionId) return;
    this.currentSection = sectionId;
    this.currentParams = params;
    const request = ++this.sectionRequest;
    window.clearTimeout(this.startTimer);
    window.clearTimeout(this.stopTimer);
    if (this.sequencer) this.scheduleSection(params, request);
  }

  stopSection() {
    this.currentSection = null;
    this.currentParams = null;
    const request = ++this.sectionRequest;
    window.clearTimeout(this.startTimer);
    window.clearTimeout(this.stopTimer);
    if (!this.sequencer) return;

    this.sequencer.setVolume(0);
    this.stopTimer = window.setTimeout(() => {
      if (request !== this.sectionRequest) return;
      this.sequencer?.stop();
    }, 500);
  }

  tick() {
    this.sequencer?.tick();
  }

  private initialize() {
    if (this.ctx) return;
    if (typeof window.AudioContext === 'undefined') {
      throw new Error('This browser does not support Web Audio.');
    }

    const ctx = new window.AudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.value = this.muted ? 0 : 0.7;
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.sequencer = new Sequencer(ctx, masterGain);
    this.drone = new DroneLayer(ctx, masterGain);
  }

  private scheduleSection(params: SectionAudioParams, request: number) {
    if (!this.sequencer) return;
    this.sequencer.setVolume(0);
    this.startTimer = window.setTimeout(() => {
      if (request !== this.sectionRequest || !this.currentSection) return;
      this.sequencer?.start(params);
      this.sequencer?.setVolume(0.12);
    }, 300);
  }
}
