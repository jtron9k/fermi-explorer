import { SynthVoice } from './SynthVoice';
import { SectionAudioParams } from '../content/sections';

export class Sequencer {
  private ctx: AudioContext;
  private voice: SynthVoice;
  private params: SectionAudioParams | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;
  private isPlaying = false;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.voice = new SynthVoice(ctx, destination);
  }

  start(params: SectionAudioParams) {
    this.params = params;
    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    this.isPlaying = true;
  }

  stop() {
    this.isPlaying = false;
    this.voice.setVolume(0);
  }

  setVolume(v: number) {
    this.voice.setVolume(v);
  }

  tick() {
    if (!this.isPlaying || !this.params) return;

    const lookAhead = 0.2; // schedule 200ms ahead
    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      const stepDuration = 60 / this.params.tempo / 2; // 8th notes
      const noteIdx = this.params.pattern[this.stepIndex % this.params.pattern.length];

      if (noteIdx !== null) {
        const midi = this.params.rootNote + this.params.scale[noteIdx % this.params.scale.length];
        const octaveShift = Math.floor(noteIdx / this.params.scale.length) * 12;
        this.voice.playNote(
          midi + octaveShift,
          this.nextStepTime,
          stepDuration * 0.8,
          this.params.waveform,
          this.params.filterCutoff,
          this.params.reverbMix,
        );
      }

      this.nextStepTime += stepDuration;
      this.stepIndex++;
    }
  }

  destroy() {
    this.stop();
    this.voice.destroy();
  }
}
