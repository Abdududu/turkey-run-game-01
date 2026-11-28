// Sound effects, synthesised with WebAudio — no audio files, no network. Every sound is
// a short oscillator or noise burst with an envelope, so the game stays silent until the
// player first interacts (browsers block audio before a gesture), and a mute toggle
// silences it all. In a headless run the audio context may not exist; every call guards.

export function createSound() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const audio = ensure();
    if (!audio || !master) return;
    try {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audio.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), audio.currentTime + duration);
      gain.gain.setValueAtTime(volume, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      osc.stop(audio.currentTime + duration + 0.02);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  function noise(duration, volume, lowpass) {
    if (muted) return;
    const audio = ensure();
    if (!audio || !master) return;
    try {
      const length = Math.max(1, Math.floor(audio.sampleRate * duration));
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      const gain = audio.createGain();
      gain.gain.value = volume;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start();
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** The turkey's own two-note gobble. */
    gobble() {
      tone(520, 0.09, 'square', 0.16, 380);
      setTimeout(() => tone(660, 0.12, 'square', 0.16, 430), 90);
    },
    jump() {
      tone(280, 0.16, 'sine', 0.2, 620);
    },
    dash() {
      noise(0.18, 0.22, 2400);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.22);
      setTimeout(() => tone(1320, 0.12, 'sine', 0.2), 70);
    },
    goldCorn() {
      tone(660, 0.1, 'triangle', 0.22);
      setTimeout(() => tone(880, 0.1, 'triangle', 0.22), 80);
      setTimeout(() => tone(1320, 0.18, 'triangle', 0.22), 160);
    },
    chili() {
      tone(300, 0.3, 'sawtooth', 0.14, 900);
    },
    feather() {
      tone(523, 0.12, 'sine', 0.2);
      setTimeout(() => tone(784, 0.16, 'sine', 0.2), 100);
    },
    hit() {
      noise(0.22, 0.3, 900);
      tone(160, 0.25, 'sawtooth', 0.18, 70);
    },
    stumble() {
      noise(0.14, 0.2, 1400);
    },
    /** The farmer spots the turkey: a sharp two-note yell. */
    spotted() {
      tone(220, 0.12, 'square', 0.22, 180);
      setTimeout(() => tone(330, 0.2, 'square', 0.22, 260), 110);
    },
    knifeThrow() {
      noise(0.12, 0.16, 3200);
    },
    ovenBurst() {
      noise(0.3, 0.18, 700);
    },
    caught() {
      tone(392, 0.15, 'square', 0.2, 300);
      setTimeout(() => tone(311, 0.15, 'square', 0.2, 233), 140);
      setTimeout(() => tone(233, 0.35, 'square', 0.2, 150), 280);
    },
    stageClear() {
      tone(523, 0.12, 'triangle', 0.2);
      setTimeout(() => tone(659, 0.12, 'triangle', 0.2), 110);
      setTimeout(() => tone(784, 0.22, 'triangle', 0.2), 220);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.22, 'triangle', 0.22), i * 120));
    },
  };
}
