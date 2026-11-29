// Plays a list of sentences while synthesis runs ahead of the playhead.
//
// WHY NOT speakSegments(): it synthesises every segment before the first sound (it has to, for
// DLAB's gapless stress syllables). A long reply on a phone would be minutes of silence. Here a
// single worker makes clips in order starting at the playhead, so sentence 1 plays as soon as it
// exists and the rest are usually ready before they are needed. One worker, never two: an ONNX
// session cannot run two generate() calls at once.
//
// After a jump, the worker makes the clips from the new playhead first, then fills in the earlier
// ones it skipped, so a replay or a jump back is instant once everything is made.

import { synthesizeClip, primeAudio, speak, stop as stopEngine } from '../shared/ttsEngine';

export class Reader {
  constructor({ chunks, provider, voiceName, speed, onChange }) {
    this.chunks = chunks;
    this.provider = provider;
    this.voiceName = voiceName;
    this.speed = speed;
    this.onChange = onChange;
    this.clips = new Map();
    this.waiters = new Map();
    this.failed = new Set();
    this.head = 0;
    this.playing = false;
    this.paused = false;
    this.gen = 0;
    this.source = null;
    this.workerRunning = false;
    this.disposed = false;
    this.error = null;
    this.notes = [];
  }

  get neural() {
    return this.provider !== 'webspeech';
  }

  state() {
    return {
      index: this.head,
      playing: this.playing,
      paused: this.paused,
      ready: this.neural ? this.clips.size : this.chunks.length,
      total: this.chunks.length,
      error: this.error,
      notes: this.notes,
      provider: this.provider,
      waiting: this.playing && !this.paused && this.neural && !this.clips.has(this.head),
    };
  }

  emit() {
    if (!this.disposed) this.onChange?.(this.state());
  }

  nextToMake() {
    const n = this.chunks.length;
    for (let k = 0; k < n; k++) {
      const i = (this.head + k) % n;
      if (!this.clips.has(i) && !this.failed.has(i)) return i;
    }
    return -1;
  }

  async runWorker() {
    if (this.workerRunning || !this.neural) return;
    this.workerRunning = true;
    try {
      for (;;) {
        if (this.disposed) return;
        const i = this.nextToMake();
        if (i < 0) return;
        try {
          const buf = await synthesizeClip(this.chunks[i].text, {
            provider: this.provider,
            voiceName: this.voiceName,
            speed: this.speed,
          });
          if (this.disposed) return;
          if (buf) this.clips.set(i, buf); else this.failed.add(i);
        } catch (err) {
          if (this.disposed) return;
          this.failed.add(i);
          if (this.clips.size === 0) {
            // Nothing has ever been made, so this voice is broken on this device. Never just stop
            // (Trey, 2026-11-26: "fails and does nothing"): drop to the next voice, say why, and
            // release the playback loop, which is waiting on this sentence.
            const label = this.provider === 'kokoro' ? 'Kokoro' : 'Piper';
            this.notes.push(`${label} did not work on this device (${String(err?.message || err)}).`);
            this.provider = this.provider === 'kokoro' ? 'piper' : 'webspeech';
            this.voiceName = undefined;
            this.failed.clear();
            this.waiters.forEach((list) => list.forEach((r) => r()));
            this.waiters.clear();
            this.emit();
            if (!this.neural) return;
            continue;
          }
        }
        this.waiters.get(i)?.forEach((r) => r());
        this.waiters.delete(i);
        this.emit();
      }
    } finally {
      this.workerRunning = false;
    }
  }

  whenReady(i) {
    if (this.clips.has(i) || this.failed.has(i)) return Promise.resolve();
    return new Promise((r) => {
      const list = this.waiters.get(i) ?? [];
      list.push(r);
      this.waiters.set(i, list);
    });
  }

  stopSource() {
    if (this.source) {
      this.source.onended = null;
      try { this.source.stop(); } catch { /* not started */ }
      try { this.source.disconnect(); } catch { /* already */ }
      this.source = null;
    }
    if (!this.neural) stopEngine();
  }

  playBuffer(buf) {
    const ctx = primeAudio();
    return new Promise((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      // Kokoro speaks at the chosen speed itself (pitch kept). Piper has no speed control, so it
      // is sped up at playback, which raises the pitch with it.
      if (this.provider === 'piper') src.playbackRate.value = this.speed;
      src.connect(ctx.destination);
      src.onended = () => resolve();
      this.source = src;
      src.start();
    });
  }

  /** Read from sentence `from` to the end. Must be called from a tap (it resumes the audio). */
  async play(from = this.head) {
    const ctx = primeAudio();
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
    this.stopSource();
    const gen = ++this.gen;
    this.head = Math.max(0, Math.min(from, this.chunks.length - 1));
    this.playing = true;
    this.paused = false;
    this.error = null;
    this.failed.clear();
    this.emit();
    this.runWorker();

    while (gen === this.gen && this.head < this.chunks.length) {
      const i = this.head;
      if (this.neural) {
        await this.whenReady(i);
        if (gen !== this.gen) return;
        if (!this.neural) continue;
        this.emit();
        const buf = this.clips.get(i);
        if (buf) await this.playBuffer(buf);
      } else {
        await speak(this.chunks[i].text, { provider: 'webspeech', voiceName: this.voiceName, rate: this.speed });
      }
      if (gen !== this.gen) return;
      this.head = i + 1;
      this.emit();
    }
    if (gen === this.gen) {
      this.head = Math.max(0, this.chunks.length - 1);
      this.playing = false;
      this.emit();
    }
  }

  // Web Audio pauses mid-word by suspending the context. The device voice is restarted from the
  // top of the sentence instead: speechSynthesis.pause()/resume() garbles speech on phones
  // (see the warning in ttsEngine.js and the TKB CLAUDE.md).
  pause() {
    if (!this.playing || this.paused) return;
    this.paused = true;
    if (this.neural) primeAudio()?.suspend().catch(() => {});
    else { this.gen += 1; stopEngine(); }
    this.emit();
  }

  resume() {
    if (!this.paused) return;
    if (this.neural) {
      this.paused = false;
      primeAudio()?.resume().catch(() => {});
      this.emit();
    } else {
      this.play(this.head);
    }
  }

  jump(i) {
    if (this.playing) this.play(i);
    else { this.head = Math.max(0, Math.min(i, this.chunks.length - 1)); this.emit(); }
  }

  halt() {
    this.gen += 1;
    this.stopSource();
    if (this.paused && this.neural) primeAudio()?.resume().catch(() => {});
    this.playing = false;
    this.paused = false;
    this.emit();
  }

  dispose() {
    this.halt();
    this.disposed = true;
    this.waiters.forEach((list) => list.forEach((r) => r()));
    this.waiters.clear();
  }

  /** Every clip joined into one WAV, so it can play with the phone locked or be saved. */
  toWav(gapSeconds = 0.25) {
    if (!this.neural || this.clips.size < this.chunks.length) return null;
    const bufs = this.chunks.map((_, i) => this.clips.get(i));
    const rate = bufs[0].sampleRate;
    const gap = Math.round(gapSeconds * rate);
    const total = bufs.reduce((n, b) => n + b.length + gap, 0);
    const pcm = new Int16Array(total);
    let o = 0;
    for (const b of bufs) {
      const d = b.getChannelData(0);
      for (let k = 0; k < d.length; k++) pcm[o + k] = Math.max(-1, Math.min(1, d[k])) * 32767;
      o += d.length + gap;
    }
    const header = new DataView(new ArrayBuffer(44));
    const w = (off, str) => [...str].forEach((c, k) => header.setUint8(off + k, c.charCodeAt(0)));
    w(0, 'RIFF'); header.setUint32(4, 36 + pcm.byteLength, true); w(8, 'WAVE');
    w(12, 'fmt '); header.setUint32(16, 16, true); header.setUint16(20, 1, true); header.setUint16(22, 1, true);
    header.setUint32(24, rate, true); header.setUint32(28, rate * 2, true); header.setUint16(32, 2, true); header.setUint16(34, 16, true);
    w(36, 'data'); header.setUint32(40, pcm.byteLength, true);
    return new Blob([header, pcm], { type: 'audio/wav' });
  }
}
