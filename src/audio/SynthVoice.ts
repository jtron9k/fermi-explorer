import { midiToFreq } from '../utils/math';

export class SynthVoice {
  private ctx: AudioContext;
  private osc1: OscillatorNode;
  private osc2: OscillatorNode;
  private gain: GainNode;
  private filter: BiquadFilterNode;
  private dryGain: GainNode;
  private wetGain: GainNode;
  private convolver: ConvolverNode;
  private output: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 1200;
    this.filter.Q.value = 2;

    this.gain = ctx.createGain();
    this.gain.gain.value = 0;

    this.output = ctx.createGain();
    this.output.gain.value = 0.12;

    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 1;

    this.wetGain = ctx.createGain();
    this.wetGain.gain.value = 0;

    this.convolver = ctx.createConvolver();
    this.convolver.buffer = createReverbImpulse(ctx, 1.8, 2.8);

    this.osc1 = ctx.createOscillator();
    this.osc1.type = 'square';
    this.osc1.frequency.value = 440;

    this.osc2 = ctx.createOscillator();
    this.osc2.type = 'sawtooth';
    this.osc2.frequency.value = 440;
    this.osc2.detune.value = 7; // slight detune for thickness

    this.osc1.connect(this.gain);
    this.osc2.connect(this.gain);
    this.gain.connect(this.filter);
    this.filter.connect(this.dryGain);
    this.dryGain.connect(this.output);
    this.filter.connect(this.convolver);
    this.convolver.connect(this.wetGain);
    this.wetGain.connect(this.output);
    this.output.connect(destination);

    this.osc1.start();
    this.osc2.start();
  }

  playNote(
    midi: number,
    time: number,
    duration: number,
    waveform: OscillatorType,
    filterCutoff: number,
    reverbMix: number,
  ) {
    const freq = midiToFreq(midi);
    this.osc1.type = waveform;
    this.osc1.frequency.setValueAtTime(freq, time);
    this.osc2.frequency.setValueAtTime(freq * 1.002, time);

    this.filter.frequency.setValueAtTime(filterCutoff, time);
    const mix = Math.max(0, Math.min(1, reverbMix));
    this.dryGain.gain.setTargetAtTime(1 - mix * 0.35, time, 0.04);
    this.wetGain.gain.setTargetAtTime(mix * 0.75, time, 0.04);

    // ADSR: quick attack, sustain, release
    const attack = 0.02;
    const release = Math.min(0.15, duration * 0.3);
    this.gain.gain.cancelScheduledValues(time);
    this.gain.gain.setValueAtTime(0, time);
    this.gain.gain.linearRampToValueAtTime(0.3, time + attack);
    this.gain.gain.setValueAtTime(0.3, time + duration - release);
    this.gain.gain.linearRampToValueAtTime(0, time + duration);
  }

  setVolume(v: number) {
    this.output.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
  }

  destroy() {
    this.osc1.stop();
    this.osc2.stop();
    this.osc1.disconnect();
    this.osc2.disconnect();
    this.gain.disconnect();
    this.filter.disconnect();
    this.dryGain.disconnect();
    this.convolver.disconnect();
    this.wetGain.disconnect();
    this.output.disconnect();
  }
}

function createReverbImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const frameCount = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, frameCount, ctx.sampleRate);
  let seed = 0x4645_524d;

  const random = () => {
    seed = (seed * 1_664_525 + 1_013_904_223) >>> 0;
    return seed / 4_294_967_296;
  };

  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < frameCount; i += 1) {
      const envelope = (1 - i / frameCount) ** decay;
      samples[i] = (random() * 2 - 1) * envelope;
    }
  }

  return impulse;
}
