export class DroneLayer {
  private ctx: AudioContext;
  private osc: OscillatorNode;
  private lfo: OscillatorNode;
  private lfoGain: GainNode;
  private filter: BiquadFilterNode;
  private gain: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;

    this.osc = ctx.createOscillator();
    this.osc.type = 'sawtooth';
    this.osc.frequency.value = 36.7; // D1-ish

    this.lfo = ctx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.value = 0.08; // very slow wobble

    this.lfoGain = ctx.createGain();
    this.lfoGain.gain.value = 5;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 120;
    this.filter.Q.value = 3;

    this.gain = ctx.createGain();
    this.gain.gain.value = 0;

    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.osc.frequency);
    this.osc.connect(this.filter);
    this.filter.connect(this.gain);
    this.gain.connect(destination);

    this.osc.start();
    this.lfo.start();
  }

  fadeIn(duration = 3) {
    this.gain.gain.setTargetAtTime(0.06, this.ctx.currentTime, duration);
  }

  fadeOut(duration = 2) {
    this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, duration);
  }
}
