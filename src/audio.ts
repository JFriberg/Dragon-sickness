// Every sound is made on the spot from oscillators and noise: there is not a recorded note in it.

export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** What is played goes one of two ways to the ear: the notes that are held under everything, and all that happens. */
  private tune: GainNode | null = null;
  private sfx: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private drone: GainNode | null = null;
  private wind: GainNode | null = null;
  private lastPick = 0;
  private lastChop = 0;
  on = true;
  /** How loud each of the two is, from nought to one. */
  music = 0.6;
  volume = 0.6;

  /** Sound may only begin once something has been pressed; call this then. */
  start(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = this.on ? 1 : 0;
    this.master.connect(ctx.destination);
    this.tune = ctx.createGain();
    this.tune.gain.value = this.music;
    this.tune.connect(this.master);
    this.sfx = ctx.createGain();
    this.sfx.gain.value = this.volume;
    this.sfx.connect(this.master);
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) {
      // Brownish: each sample leans on the one before.
      b = (b + (Math.random() * 2 - 1) * 0.12) * 0.985;
      d[i] = b * 3.2;
    }
    // The deep: two low notes a little apart, that beat slowly against each other.
    this.drone = ctx.createGain();
    this.drone.gain.value = 0;
    this.drone.connect(this.tune);
    for (const f of [41.2, 41.75, 61.9]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = f > 60 ? 0.16 : 0.42;
      o.connect(g).connect(this.drone);
      o.start();
    }
    // The open air: wind.
    this.wind = ctx.createGain();
    this.wind.gain.value = 0;
    this.wind.connect(this.sfx);
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 420;
    f.Q.value = 0.5;
    src.connect(f).connect(this.wind);
    src.start();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lg = ctx.createGain();
    lg.gain.value = 160;
    lfo.connect(lg).connect(f.frequency);
    lfo.start();
  }

  setOn(on: boolean): void {
    this.on = on;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  /** How loud the music is, and how loud everything else: each from nought to one. */
  setMusic(v: number): void {
    this.music = v;
    if (this.tune && this.ctx) this.tune.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  setVolume(v: number): void {
    this.volume = v;
    if (this.sfx && this.ctx) this.sfx.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  /** How far under the mountain the listener is, 0..1: wind above, the drone below. */
  ambience(under: number): void {
    if (!this.ctx || !this.drone || !this.wind) return;
    const t = this.ctx.currentTime;
    this.drone.gain.setTargetAtTime(0.12 * under, t, 0.8);
    this.wind.gain.setTargetAtTime(0.1 * (1 - under), t, 0.8);
  }

  private burst(freq: number, q: number, dur: number, gain: number, type: BiquadFilterType = 'bandpass'): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx || !this.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.5;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(t, Math.random() * 1.5, dur + 0.05);
  }

  private tone(freq: number, dur: number, gain: number, type: OscillatorType = 'sine', slide = 1, when = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfx) return;
    const o = ctx.createOscillator();
    o.type = type;
    const t = ctx.currentTime + when;
    o.frequency.setValueAtTime(freq, t);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(this.sfx);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  /** A pick on rock. `near` 0..1 is how close it is to the listener. */
  pick(near: number): void {
    if (!this.ctx || near <= 0.02) return;
    const now = this.ctx.currentTime;
    if (now - this.lastPick < 0.07) return;
    this.lastPick = now;
    const k = near * near;
    this.tone(1500 + Math.random() * 900, 0.09, 0.07 * k, 'triangle', 0.7);
    this.burst(2600, 1.2, 0.07, 0.22 * k);
    this.burst(300, 0.8, 0.14, 0.22 * k, 'lowpass');
  }

  /** An axe in a tree: a dry knock, and the wood answering lower down. */
  chop(near: number): void {
    if (!this.ctx || near <= 0.02) return;
    const now = this.ctx.currentTime;
    if (now - this.lastChop < 0.11) return;
    this.lastChop = now;
    const k = near * near;
    this.burst(900 + Math.random() * 260, 2.2, 0.06, 0.34 * k);
    this.tone(170 + Math.random() * 40, 0.1, 0.11 * k, 'triangle', 0.6);
    this.burst(240, 0.9, 0.12, 0.16 * k, 'lowpass');
  }

  /** Something set in place. */
  place(near: number): void {
    if (near <= 0.02) return;
    this.burst(520, 1.4, 0.12, 0.3 * near);
    this.tone(150, 0.12, 0.1 * near, 'sine', 0.6);
  }

  /** The roof coming down. */
  rumble(near: number): void {
    const k = 0.25 + 0.75 * near;
    this.burst(90, 0.6, 2.4, 1.1 * k, 'lowpass');
    this.burst(260, 0.7, 1.1, 0.5 * k, 'lowpass');
    this.tone(38, 1.8, 0.5 * k, 'sine', 0.6);
  }

  /** A door within: the latch, and the leaf coming to against its frame - or the creak of it swinging open. */
  door(near: number, shut: boolean): void {
    if (near <= 0.02) return;
    if (shut) {
      this.burst(190, 0.9, 0.16, 0.42 * near, 'lowpass');
      this.tone(96, 0.14, 0.12 * near, 'sine', 0.6);
    } else {
      this.tone(240 + Math.random() * 30, 0.26, 0.05 * near, 'sawtooth', 0.8);
      this.burst(420, 1.2, 0.1, 0.16 * near);
    }
  }

  /** One block landing. */
  thud(near: number): void {
    if (near <= 0.02) return;
    this.burst(140, 0.8, 0.3, 0.5 * near, 'lowpass');
  }

  /** A cudgel on the planks of the gate: a boom from the wood, and the rattle of its ironwork. */
  bang(near: number): void {
    if (near <= 0.02) return;
    this.tone(74 + Math.random() * 10, 0.3, 0.55 * near, 'sine', 0.5);
    this.burst(210, 0.9, 0.2, 0.3 * near, 'lowpass');
    this.burst(2300 + Math.random() * 500, 3, 0.07, 0.07 * near);
  }

  /** A blow on a head: short, dull, and not to be mistaken for anything else. */
  bonk(near: number): void {
    if (near <= 0.02) return;
    this.tone(330, 0.12, 0.3 * near, 'triangle', 0.45);
    this.burst(600, 1.5, 0.05, 0.22 * near);
  }

  /** A stall goes to pieces: wood splitting, and what was on it coming down. */
  crash(near: number): void {
    if (near <= 0.02) return;
    for (let i = 0; i < 5; i++) this.tone(140 + Math.random() * 260, 0.09, 0.16 * near, 'triangle', 0.55, i * 0.05 + Math.random() * 0.03);
    this.burst(1500, 0.7, 0.35, 0.3 * near);
    this.burst(180, 0.8, 0.4, 0.4 * near, 'lowpass');
  }

  /** Three knocks on the gate. */
  knock(): void {
    for (let i = 0; i < 3; i++) {
      this.tone(92, 0.22, 0.6, 'sine', 0.55, i * 0.3);
      this.tone(184, 0.1, 0.18, 'triangle', 0.6, i * 0.3);
    }
  }

  /** Something good: a few notes going up, as on a horn. */
  chime(): void {
    const notes = [196, 261.6, 293.7, 392];
    notes.forEach((f, i) => {
      this.tone(f, 0.9, 0.11, 'triangle', 1, i * 0.13);
      this.tone(f * 2, 0.7, 0.03, 'sine', 1, i * 0.13);
    });
  }

  /** Something to mind. */
  warn(): void {
    this.tone(220, 0.35, 0.12, 'triangle', 0.84);
    this.tone(165, 0.5, 0.12, 'triangle', 0.84, 0.22);
  }

  /** A button, a mark made. */
  click(): void {
    this.tone(660, 0.05, 0.05, 'triangle', 1.3);
  }

  /** A coin struck at the mint: the die coming down, and the ring of the gold. Only near by. */
  coin(near: number): void {
    if (near <= 0.45) return;
    const k = ((near - 0.45) / 0.55) ** 2;
    this.burst(900, 1.5, 0.05, 0.1 * k, 'lowpass');
    this.tone(2900 + Math.random() * 500, 0.16, 0.035 * k, 'sine', 0.985, 0.03);
    this.tone(4350 + Math.random() * 600, 0.1, 0.014 * k, 'sine', 0.99, 0.03);
  }

  /** A blow on a shield: iron rung, and dying away. */
  clang(near: number): void {
    if (near <= 0.02) return;
    this.tone(640 + Math.random() * 120, 0.22, 0.09 * near, 'square', 0.7);
    this.tone(960 + Math.random() * 200, 0.16, 0.05 * near, 'triangle', 0.7, 0.01);
    this.burst(2600 + Math.random() * 600, 2, 0.06, 0.16 * near);
  }

  /** A spear goes home: a short rush of air, and a dull stop. */
  stab(near: number): void {
    if (near <= 0.02) return;
    this.burst(1800, 1.2, 0.07, 0.16 * near);
    this.tone(150, 0.1, 0.16 * near, 'triangle', 0.5, 0.05);
  }

  /** A crossbow is loosed: the string, the bolt through the air, and where it stops. */
  bolt(near: number): void {
    if (near <= 0.02) return;
    this.tone(310, 0.06, 0.14 * near, 'square', 0.35);
    this.burst(2400, 1.6, 0.12, 0.12 * near);
    this.tone(120, 0.1, 0.14 * near, 'triangle', 0.5, 0.16);
  }

  /** The small folk of the woods: thin, quick voices, one over another. */
  chitter(): void {
    for (let i = 0; i < 6; i++) this.tone(700 + Math.random() * 900, 0.07, 0.035, 'sawtooth', 0.6, i * 0.08 + Math.random() * 0.05);
  }

  /** A troll, somewhere near: as low as a mill wheel, and rising at the end of it. */
  growl(): void {
    for (let i = 0; i < 3; i++) this.tone(46 + i * 11, 1.3, 0.16, 'sawtooth', 1.35, i * 0.05);
    this.tone(88, 0.9, 0.09, 'square', 0.7, 0.35);
    this.burst(190, 1.2, 1.2, 0.3);
  }

  /** Plate taken up, or laid by: iron on iron, and the buckles after it. */
  clank(near: number): void {
    if (near <= 0.02) return;
    for (let i = 0; i < 3; i++) {
      this.tone(1250 + Math.random() * 900, 0.08, 0.05 * near, 'square', 0.8, i * 0.09 + Math.random() * 0.03);
      this.burst(3200 + Math.random() * 800, 2.5, 0.05, 0.1 * near);
    }
    this.tone(210, 0.12, 0.1 * near, 'triangle', 0.6);
  }

  /** The shields go up, edge to edge - or come down: iron on iron along the whole line, and their feet set in the ground. */
  wall(up: boolean): void {
    for (let i = 0; i < 5; i++) {
      this.tone((up ? 520 : 380) + Math.random() * 260, 0.09, 0.05, 'square', 0.75, i * 0.045 + Math.random() * 0.02);
      this.burst(2400 + Math.random() * 900, 2.2, 0.06, 0.09);
    }
    this.tone(up ? 95 : 130, 0.2, 0.14, 'triangle', 0.6, up ? 0.2 : 0);
  }

  /** A rank thrusts as one: a short shout, low, and the rush of the spears. The rear rank's is the lower. */
  heave(near: number, rear: boolean): void {
    if (near <= 0.02) return;
    this.tone(rear ? 150 : 175, 0.16, 0.1 * near, 'sawtooth', 0.82);
    this.tone(rear ? 225 : 262, 0.12, 0.05 * near, 'sawtooth', 0.85, 0.01);
    this.burst(1500, 1, 0.09, 0.1 * near);
  }

  /** The armourer's hammer on hot iron: a bright ring, and the anvil under it. */
  hammer(near: number): void {
    if (near <= 0.02) return;
    this.tone(1480 + Math.random() * 160, 0.2, 0.07 * near, 'triangle', 0.92);
    this.tone(2210 + Math.random() * 240, 0.12, 0.035 * near, 'sine', 0.95, 0.005);
    this.tone(190, 0.09, 0.08 * near, 'triangle', 0.6);
    this.burst(3600, 3, 0.04, 0.07 * near);
  }

  /** The dwarfs are called to arms: a horn, low, and its fifth over it. */
  horn(): void {
    this.tone(110, 1.5, 0.16, 'sawtooth', 1);
    this.tone(165, 1.3, 0.09, 'sawtooth', 1, 0.2);
    this.tone(220, 1.0, 0.05, 'triangle', 1, 0.4);
  }

  /** A bar out of the furnace. */
  hiss(near: number): void {
    if (near <= 0.02) return;
    this.burst(5200, 0.7, 0.5, 0.12 * near, 'highpass');
  }
}
