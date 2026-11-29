// Provider-agnostic text-to-speech adapter. Shared: DLAB's listening drill and AFOQT's
// read-aloud both run on it. (It began as `dlab/engine/voice.js`; moved 2026-09-04 when AFOQT
// needed the same three providers rather than reaching into another sub-app's folder.)
//
// Three engines share one API so the rest of the app never branches on which
// voice is active. Piper and Kokoro are multi-megabyte WASM models, so they
// are loaded with a dynamic import() INSIDE the function that needs them —
// never at module scope — so selecting Web Speech (the default) never pulls
// either bundle over the wire.
//
// audioScript.js emits ordered segments, each with its own rate/pitch/volume,
// because a stress item is only answerable if one syllable is audibly louder,
// slower and higher than its neighbours. speakSegments() is what turns that
// segment list into gapless audio, per provider.
//
// ── QUALITY IS THE REASON THE NEURAL PROVIDERS EXIST ─────────────────────────────────────
// Web Speech quality is whatever the device happens to ship, and on a phone that is often an
// old compact voice that sounds mechanical however carefully it is driven. Piper and Kokoro
// synthesise real audio from a neural model, which is a different class of output, not a
// tuning of the same one. Trey, 2026-09-04, on the built-in voice: "truly terrible quality".
//
// One thing NOT to assert here: routing. Web Speech output does not go through Web Audio, so
// there is no `setSinkId()` and nothing a page can do to steer it — which led to an
// assumption that it therefore cannot reach a car over Bluetooth. Trey checked, and on his
// phone it does. Whatever the platform does with that stream, it is not ours to control and
// not something this file should claim to know. The neural path returns real audio and goes
// through Web Audio, so it routes like music does; that much is true regardless.

import { cacheKey, getClip, putClip, hasClip, clearClips } from './ttsCache';

export { clearClips };

export const PROVIDERS = [
  { id: 'webspeech', label: 'Web Speech', note: 'Built into the browser. Zero download, and whatever quality the device happens to ship.' },
  { id: 'piper', label: 'Piper', note: 'VITS neural voice via ONNX/WASM. ~75MB, cached after first use. Fast enough for a phone.' },
  { id: 'kokoro', label: 'Kokoro', note: 'Kokoro-82M via transformers.js. Best quality, heaviest download and the slowest to synthesise.' },
];

const DEFAULTS = { rate: 0.95, pitch: 1.0, volume: 1.0 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const clampRate = (v) => clamp(v ?? DEFAULTS.rate, 0.5, 2);
const clampPitch = (v) => clamp(v ?? DEFAULTS.pitch, 0, 2);
const clampVolume = (v) => clamp(v ?? DEFAULTS.volume, 0, 1);

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;

let fallbackReason = null;
export function lastFallbackReason() {
  return fallbackReason;
}

// Model handles, cached per "provider:voiceName" so a second speak() with the
// same voice does not re-download or re-init the runtime.
const modelCache = new Map();

// Everything currently in flight, so stop() can reach it regardless of which
// provider started it.
let activeToken = 0;
let activeWatchdogs = [];
let activeAudioCtx = null;
let activeAudioSources = [];

function clearWatchdogs() {
  activeWatchdogs.forEach(clearTimeout);
  activeWatchdogs = [];
}

// The one AudioContext the neural providers play through, created inside a user gesture.
//
// AN AUDIOCONTEXT CREATED OUTSIDE A GESTURE STARTS SUSPENDED AND NEVER PLAYS. Synthesis is
// asynchronous and can take seconds, so a context constructed at the point of playback is
// always outside the gesture that asked for the speech - on iOS that is silent audio with no
// error anywhere. Priming one on the click that turns voice on, and reusing it, is what makes
// the neural path work on a phone at all. Reusing it also stops the per-utterance
// create/close churn, which browsers cap.
let sharedCtx = null;

export function primeAudio() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new Ctor();
  if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {});
  return sharedCtx;
}

function stopActiveAudio() {
  activeAudioSources.forEach((src) => {
    try { src.stop(); } catch { /* already stopped */ }
    try { src.disconnect(); } catch { /* already disconnected */ }
  });
  activeAudioSources = [];
  // Never close the primed context - it is the one thing here that cannot be recreated outside
  // a user gesture. Only a context this module made for itself gets torn down.
  if (activeAudioCtx && activeAudioCtx !== sharedCtx) {
    activeAudioCtx.close().catch(() => {});
  }
  activeAudioCtx = null;
}

// Every in-flight loop (Web Speech segment-by-segment, or the buffer scheduler)
// checks its captured token against this one before doing anything further, so
// bumping it here is what makes stop() reach a provider it didn't start.
export function stop() {
  activeToken += 1;
  clearWatchdogs();
  stopActiveAudio();
  if (synth) synth.cancel();
}

export function isSpeaking() {
  if (synth?.speaking) return true;
  // A finished source stays in the list until the next stop(); `playbackState`
  // is not portable, so treat a live context with scheduled sources as speaking.
  return activeAudioSources.length > 0 && activeAudioCtx?.state === 'running';
}

export function isSupported(providerId) {
  if (providerId === 'webspeech') return !!synth;
  // Piper/Kokoro need WASM at minimum; actual availability is only known once
  // the dynamic import resolves, so this is best-effort.
  return typeof WebAssembly !== 'undefined';
}

// Chrome returns [] from getVoices() on the very first call and only fills the
// list in asynchronously via 'voiceschanged' — sometimes never, if the page
// never touches audio again. A short timeout fallback means listVoices()
// still resolves (possibly empty) instead of hanging forever.
function webSpeechVoices() {
  if (!synth) return Promise.resolve([]);
  const existing = synth.getVoices();
  if (existing.length) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let done = false;
    const finish = (voices) => {
      if (done) return;
      done = true;
      synth.removeEventListener('voiceschanged', onChange);
      clearTimeout(timer);
      resolve(voices);
    };
    const onChange = () => finish(synth.getVoices());
    synth.addEventListener('voiceschanged', onChange);
    const timer = setTimeout(() => finish(synth.getVoices()), 1000);
  });
}

async function listWebSpeechVoices() {
  const voices = await webSpeechVoices();
  return voices.map((v) => ({ id: v.voiceURI, name: v.name, lang: v.lang }));
}

/**
 * SAFARI DOES NOT IMPLEMENT ASYNC ITERATION ON ReadableStream, and Kokoro cannot load without it.
 *
 * Reported from an iPhone, 2026-09-04, as a crash banner the moment Kokoro was selected:
 *   TypeError: undefined is not a function (near '...B of M...')
 * The offending line is in the espeak-ng phonemizer that kokoro-js initialises at module scope:
 *
 *   M = new Blob([w]).stream().pipeThrough(new DecompressionStream("gzip"));
 *   for await (const B of M) v.push(B);
 *
 * `for await` looks up `M[Symbol.asyncIterator]`, which is undefined in Safari — so the whole
 * module fails to evaluate and no amount of retrying helps. Async iteration IS in the WHATWG
 * Streams standard; Safari simply has not shipped it, so this is a polyfill for a real feature
 * rather than a workaround for a quirk.
 *
 * Applied lazily, immediately before the imports that need it, so nothing is patched onto a
 * global for users who never touch a neural voice.
 */
export function ensureStreamAsyncIterator() {
  if (typeof ReadableStream === 'undefined') return;
  const proto = ReadableStream.prototype;
  if (typeof proto[Symbol.asyncIterator] === 'function') return;

  const values = function values({ preventCancel = false } = {}) {
    const reader = this.getReader();
    return {
      next() {
        return reader.read().then(({ done, value }) => {
          if (done) reader.releaseLock();
          return { done, value };
        });
      },
      return(value) {
        if (preventCancel) {
          reader.releaseLock();
          return Promise.resolve({ done: true, value });
        }
        const cancelled = reader.cancel(value);
        reader.releaseLock();
        return cancelled.then(() => ({ done: true, value }));
      },
      [Symbol.asyncIterator]() { return this; },
    };
  };

  try {
    if (typeof proto.values !== 'function') proto.values = values;
    proto[Symbol.asyncIterator] = proto.values;
  } catch {
    // A frozen prototype would mean the neural providers stay unavailable here, which the
    // fallback chain already handles.
  }
}

/**
 * Marks a window during which a stray unhandled rejection is a MODEL failing to load rather than
 * the app breaking, so `errorNotifier.js` stays quiet (see the matching note there). These
 * bundles carry their own top-level promises; when one of those rejects there is no caller to
 * catch it, and the user would get a crash banner for a feature that has already fallen back to
 * the browser voice and said so in the voice panel.
 *
 * Counted, not a boolean: two providers can be loading at once and the first to finish must not
 * unmute the second.
 */
let ttsLoads = 0;
function markLoading(on) {
  ttsLoads = Math.max(0, ttsLoads + (on ? 1 : -1));
  if (typeof window !== 'undefined') window.__astralTtsLoading = ttsLoads > 0;
}

/** A provider that has already failed to initialise on this device. Retrying a module whose
 *  evaluation threw gets the same failure and the same delay, every question. */
const brokenProviders = new Set();
export function providerBroken(id) {
  return brokenProviders.has(id);
}

async function loadModule(id, importer) {
  if (modelCache.has(id)) return modelCache.get(id);
  if (brokenProviders.has(id)) throw new Error(`${id} unavailable on this browser`);
  ensureStreamAsyncIterator();
  markLoading(true);
  try {
    const mod = await importer();
    modelCache.set(id, mod);
    return mod;
  } catch (err) {
    brokenProviders.add(id);
    throw err;
  } finally {
    // A beat after the import settles: these bundles reject their own floating promises a tick
    // or two after the module itself resolves or throws.
    setTimeout(() => markLoading(false), 2000);
  }
}

async function loadPiper() {
  return loadModule('piper', () => import('@mintplex-labs/piper-tts-web'));
}

async function loadKokoro() {
  return loadModule('kokoro', () => import('kokoro-js'));
}

// Verified against the packages' own docs rather than guessed:
//   piper:  tts.predict({ text, voiceId }) -> Blob;  tts.voices() -> [{ key, ... }]
//   kokoro: KokoroTTS.from_pretrained(MODEL_ID, { dtype, device })
//           tts.generate(text, { voice }) -> RawAudio
// Both need an explicit default voice — calling either with an undefined voice
// throws, which would silently degrade every request to the browser voice and
// make the provider picker a lie.
const PIPER_DEFAULT_VOICE = 'en_US-hfc_female-medium';
const KOKORO_MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const KOKORO_DEFAULT_VOICE = 'af_heart';

async function listPiperVoices() {
  const mod = await loadPiper();
  const voices = await mod.voices();
  return voices.map((v) => ({
    id: v.key ?? v.id ?? v.name,
    name: v.name ?? v.key,
    lang: v.language?.code ?? v.lang ?? '',
  }));
}

async function listKokoroVoices() {
  const tts = await kokoroModel(KOKORO_DEFAULT_VOICE);
  // The voice table lives on the loaded instance, not on the module.
  const table = typeof tts.list_voices === 'function' ? tts.list_voices() : tts.voices;
  if (!table) return [{ id: KOKORO_DEFAULT_VOICE, name: KOKORO_DEFAULT_VOICE, lang: 'en' }];
  const entries = Array.isArray(table) ? table.map((v) => [v, null]) : Object.entries(table);
  return entries.map(([id, meta]) => ({
    id,
    name: meta?.name ?? id,
    lang: meta?.language ?? 'en',
  }));
}

export async function listVoices(providerId) {
  try {
    if (providerId === 'piper') return await listPiperVoices();
    if (providerId === 'kokoro') return await listKokoroVoices();
    return await listWebSpeechVoices();
  } catch {
    fallbackReason = providerLabel(providerId) + ' voice list could not load — used the browser voice instead.';
    return listWebSpeechVoices();
  }
}

function providerLabel(id) {
  return PROVIDERS.find((p) => p.id === id)?.label ?? id;
}

function pickWebSpeechVoice(voices, voiceName) {
  return voices.find((v) => v.name === voiceName)
    ?? voices.find((v) => v.default && v.lang?.startsWith('en'))
    ?? voices.find((v) => v.lang?.startsWith('en'))
    ?? voices[0]
    ?? null;
}

// Speaks one Web Speech segment, resolving on completion. A watchdog covers a
// real Chrome bug where a long utterance's onend simply never fires, which
// would otherwise hang the whole sequence forever; the timeout is scaled to
// text length so short segments aren't cut short and long ones don't stall.
function speakWebSpeechSegment(seg, token, voices, voiceName) {
  return new Promise((resolve) => {
    if (token !== activeToken) return resolve();
    if (!seg.text?.trim()) return resolve();

    const utter = new SpeechSynthesisUtterance(seg.text);
    const voice = pickWebSpeechVoice(voices, voiceName);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    }
    utter.rate = clampRate(seg.rate);
    utter.pitch = clampPitch(seg.pitch);
    utter.volume = clampVolume(seg.volume);

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      resolve();
    };
    utter.onend = finish;
    utter.onerror = finish;

    const watchdog = setTimeout(finish, 4000 + seg.text.length * 200);
    activeWatchdogs.push(watchdog);

    synth.speak(utter);
  });
}

async function speakWebSpeechSegments(segments, opts) {
  if (!synth) return;
  synth.cancel();
  const token = activeToken;
  const voices = await webSpeechVoices();
  for (const [i, seg] of segments.entries()) {
    if (token !== activeToken) return;
    if (opts.signal?.aborted) return;
    if (opts.onSegment) opts.onSegment(i);
    await speakWebSpeechSegment(seg, token, voices, opts.voiceName);
  }
}

/**
 * Synthesizes EVERY segment first, then schedules them all.
 *
 * WHY in two passes rather than one loop: synthesis is slow and variable. If
 * each buffer is scheduled as soon as it is synthesized, the start time computed
 * for segment 2 can already be in the past by the time segment 2 finishes
 * synthesizing — Web Audio then plays it immediately and it overlaps segment 1.
 * The overlap is worst on exactly the short syllable-sized segments a stress
 * item is made of. Synthesizing up front costs a moment of silence before the
 * word and buys playback that is actually gapless.
 */
async function synthAndPlayBuffers(synthesizeSegment, segments, opts) {
  const ctx = primeAudio();
  if (!ctx) throw new Error('no AudioContext');
  // A context primed several minutes ago can have been suspended by the browser since (tab
  // backgrounded, phone locked). Resuming is cheap and a no-op when it is already running.
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  activeAudioCtx = ctx;
  const token = activeToken;

  const buffers = [];
  for (const [i, seg] of segments.entries()) {
    if (token !== activeToken || opts.signal?.aborted) return;
    const audioBuffer = await synthesizeSegment(ctx, seg, opts);
    if (!audioBuffer) return;
    buffers.push({ seg, audioBuffer, index: i });
  }

  if (token !== activeToken || opts.signal?.aborted) return;

  let when = ctx.currentTime + 0.05;
  for (const { seg, audioBuffer, index } of buffers) {
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    // Neither Piper nor Kokoro exposes prosody on its synthesis call, so rate is
    // applied at playback. playbackRate moves pitch with it — a slower syllable
    // also sounds lower, the opposite of the pitch cue Web Speech can give — so
    // for these two providers loudness carries the stress and duration supports
    // it. Web Speech remains the provider that can do all three cues, which is
    // why it is the default for a drill built around hearing stress.
    source.playbackRate.value = clampRate(seg.rate);
    const gain = ctx.createGain();
    gain.gain.value = clampVolume(seg.volume);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(when);
    // Keeps `isSpeaking()` honest now that the context is long-lived and never leaves the
    // 'running' state on its own.
    source.onended = () => { activeAudioSources = activeAudioSources.filter((s) => s !== source); };
    activeAudioSources.push(source);
    // Everything is scheduled up front (see the note above), so "which segment is playing" is a
    // clock question rather than an event one. The caller uses it to highlight the option
    // currently being read.
    if (opts.onSegment) {
      const at = setTimeout(() => {
        if (token === activeToken) opts.onSegment(index);
      }, Math.max(0, (when - ctx.currentTime) * 1000));
      activeWatchdogs.push(at);
    }
    when += audioBuffer.duration / source.playbackRate.value;
  }

  const remaining = Math.max(0, when - ctx.currentTime) * 1000;
  await new Promise((resolve) => {
    const watchdog = setTimeout(resolve, remaining + 200);
    activeWatchdogs.push(watchdog);
  });
}

async function decodeToBuffer(ctx, source) {
  // Kokoro hands back a RawAudio; the raw Float32 samples are the most reliable
  // path since they need no container parsing at all.
  if (source?.audio instanceof Float32Array) {
    const buf = ctx.createBuffer(1, source.audio.length, source.sampling_rate || 24000);
    buf.copyToChannel(source.audio, 0);
    return buf;
  }
  const arrayBuffer = source instanceof Blob ? await source.arrayBuffer() : source;
  // decodeAudioData detaches the buffer it is given, so hand it a copy.
  return ctx.decodeAudioData(arrayBuffer.slice(0));
}

// Raw Float32 samples out of a provider, so the cache can store PCM rather than an AudioBuffer
// (an AudioBuffer belongs to one context and cannot be persisted).
async function rawPiper(seg, opts) {
  const mod = await loadPiper();
  const wav = await mod.predict({ text: seg.text, voiceId: opts.voiceName || PIPER_DEFAULT_VOICE });
  return wav; // a WAV Blob - decoded below, and cached after decoding
}

async function synthesizePiperSegment(ctx, seg, opts) {
  return cachedSynthesis('piper', ctx, seg, opts, async () => {
    const wav = await rawPiper(seg, opts);
    const buf = await decodeToBuffer(ctx, wav);
    return { samples: buf.getChannelData(0), rate: buf.sampleRate };
  });
}

let resolvedKokoroDevice = null;

async function kokoroDeviceProbe() {
  if (resolvedKokoroDevice) return resolvedKokoroDevice;
  let device = 'wasm';
  try {
    if (typeof navigator !== 'undefined' && navigator.gpu && (await navigator.gpu.requestAdapter())) device = 'webgpu';
  } catch { /* no adapter: the CPU it is */ }
  resolvedKokoroDevice = device;
  return device;
}

// The model, not a per-utterance handle, is what is expensive to load — cached
// once per voice and reused for every segment and every later call.
async function kokoroModel(voiceName) {
  const cacheKey = `kokoro:${voiceName || KOKORO_DEFAULT_VOICE}`;
  let tts = modelCache.get(cacheKey);
  if (!tts) {
    const mod = await loadKokoro();
    const TTS = mod.KokoroTTS ?? mod.default;
    // WebGPU is several times faster where it exists, and this model is big enough that the
    // difference is the difference between usable and not. But `navigator.gpu` existing is NOT
    // the same as having a GPU: found 2026-11-26, Chrome exposed it, returned no adapter, and
    // from_pretrained threw "no available backend found", so the voice never loaded at all. Ask
    // for an adapter first, and if the WebGPU load still fails, load again on the CPU.
    const device = await kokoroDeviceProbe();
    try {
      tts = await TTS.from_pretrained(KOKORO_MODEL_ID, { dtype: 'q8', device });
      // Loading is not the same as working: kokoro-js advises fp32 on WebGPU, and a q8 model can
      // load there and then throw or produce silence/NaN on the first generate(). Prove one word
      // before trusting it, so a phone with WebGPU (iOS 26 Safari) drops to the CPU instead of
      // failing every sentence.
      if (device === 'webgpu') {
        const probe = await tts.generate('Hello.', { voice: KOKORO_DEFAULT_VOICE });
        const d = probe?.audio;
        let energy = 0;
        for (let i = 0; d && i < d.length; i += 64) energy += Number.isFinite(d[i]) ? Math.abs(d[i]) : NaN;
        if (!d?.length || !Number.isFinite(energy) || energy === 0) throw new Error('webgpu produced no audio');
      }
    } catch (err) {
      if (device !== 'webgpu') throw err;
      resolvedKokoroDevice = 'wasm';
      tts = await TTS.from_pretrained(KOKORO_MODEL_ID, { dtype: 'q8', device: 'wasm' });
    }
    modelCache.set(cacheKey, tts);
  }
  return tts;
}

async function synthesizeKokoroSegment(ctx, seg, opts) {
  return cachedSynthesis('kokoro', ctx, seg, opts, async () => {
    const tts = await kokoroModel(opts.voiceName);
    const audio = await tts.generate(seg.text, { voice: opts.voiceName || KOKORO_DEFAULT_VOICE, speed: opts.speed || 1 });
    return { samples: audio.audio, rate: audio.sampling_rate || 24000 };
  });
}

/**
 * Synthesis with the persistent cache in front of it.
 *
 * This is the single most important function for whether the neural voice is usable. Kokoro is
 * roughly 0.5x real time on a desktop CPU; a cache hit is a memcpy. Every repeat - a replayed
 * question, a miss-pool item, the same option text in another template, anything prefetched
 * while the previous question was on screen - collapses to nothing.
 */
async function cachedSynthesis(providerId, ctx, seg, opts, synthesize) {
  // A Kokoro clip made at another speed is different audio, so the speed is part of its key. Speed
  // 1 keeps the bare text, so every clip cached before speed existed still hits.
  const keyText = opts.speed && opts.speed !== 1 ? `${seg.text}@${opts.speed}` : seg.text;
  const key = cacheKey(providerId, opts.voiceName, keyText);
  const hit = await getClip(ctx, key);
  if (hit) return hit;
  const { samples, rate } = await synthesize();
  if (!samples?.length) return null;
  return putClip(ctx, key, samples, rate);
}

async function speakWithProvider(providerId, segments, opts) {
  if (providerId === 'piper') {
    await synthAndPlayBuffers(synthesizePiperSegment, segments, opts);
    return;
  }
  if (providerId === 'kokoro') {
    await synthAndPlayBuffers(synthesizeKokoroSegment, segments, opts);
    return;
  }
  await speakWebSpeechSegments(segments, opts);
}

function normalizeSegments(segments) {
  return segments.map((seg) => ({
    text: seg.text,
    rate: clampRate(seg.rate),
    pitch: clampPitch(seg.pitch),
    volume: clampVolume(seg.volume),
  }));
}

/**
 * Speaks an ordered list of segments back to back, each honoring its own
 * rate/pitch/volume — how a stressed syllable is made audible. Resolves when
 * the last segment finishes, or immediately if `opts.signal` aborts mid-way.
 * @param {{text: string, rate?: number, pitch?: number, volume?: number}[]} segments
 * @param {{provider?: string, voiceName?: string, signal?: AbortSignal,
 *          onSegment?: (index: number) => void}} [opts]
 *   `onSegment` fires as each segment starts, so a caller can show where the voice has got to.
 * @returns {Promise<void>}
 */
export async function speakSegments(segments, opts = {}) {
  stop();
  activeToken += 1;
  const token = activeToken;
  fallbackReason = null;

  if (!segments?.length) return;
  const normalized = normalizeSegments(segments);

  const signal = opts.signal;
  const onAbort = () => stop();
  signal?.addEventListener('abort', onAbort);

  const chain = [opts.provider || 'webspeech', 'webspeech'];
  const tried = new Set();

  try {
    for (const providerId of chain) {
      if (tried.has(providerId)) continue;
      tried.add(providerId);
      if (token !== activeToken) return;
      try {
        await speakWithProvider(providerId, normalized, { ...opts, signal });
        return;
      } catch {
        if (providerId !== 'webspeech') {
          fallbackReason = `${providerLabel(providerId)} could not load — used the browser voice instead.`;
          continue;
        }
        // Web Speech itself failed (or is unsupported) — nothing left to fall
        // back to. Resolve silently per the "never throw at the call site"
        // contract.
        return;
      }
    }
  } finally {
    signal?.removeEventListener('abort', onAbort);
  }
}

/**
 * Speaks a single piece of text as one segment. Convenience wrapper around
 * speakSegments() for callers that don't need per-syllable prosody.
 * @param {string} text
 * @param {{provider?: string, voiceName?: string, rate?: number, pitch?: number, volume?: number, signal?: AbortSignal}} [opts]
 * @returns {Promise<void>}
 */
export async function speak(text, opts = {}) {
  return speakSegments([{ text, rate: opts.rate, pitch: opts.pitch, volume: opts.volume }], opts);
}

/**
 * Download and initialise a neural model without speaking anything.
 *
 * Worth having its own entry point because the alternative is discovering the download on the
 * first question - and the case this was built for is studying in a car, where "75MB over
 * cellular, starting now" is exactly the wrong moment. Resolves once the model is cached and
 * the next speak() is instant; rejects if the model cannot be loaded, so a caller can say so
 * rather than silently falling back to the browser voice forever.
 *
 * @param {string} providerId
 * @param {string} [voiceName]
 * @returns {Promise<void>}
 */
export async function preload(providerId, voiceName) {
  if (providerId === 'piper') { await loadPiper(); return; }
  if (providerId === 'kokoro') { await kokoroModel(voiceName); return; }
  await webSpeechVoices();
}

/**
 * Synthesise segments into the cache WITHOUT playing them.
 *
 * The whole strategy for the neural providers. Kokoro is far too slow to synthesise at the
 * moment you want to hear something, and fast enough if the work already happened - so the app
 * prefetches the next question while the current one is on screen, and offers a "prepare this
 * drill" action that walks the queue up front. Both land here.
 *
 * Deliberately independent of stop()/activeToken: preparation is not playback and must NOT be
 * cancelled by the user pressing stop on the voice, or every prefetch would be thrown away by
 * the next thing they do. Cancellation is `opts.signal` only.
 *
 * @param {{text: string}[]} segments
 * @param {{provider?: string, voiceName?: string, signal?: AbortSignal,
 *          onProgress?: (done: number, total: number) => void}} [opts]
 * @returns {Promise<{done: number, total: number, failed: number}>}
 */
export async function prepare(segments, opts = {}) {
  const providerId = opts.provider || 'webspeech';
  const list = (segments ?? []).filter((s) => s?.text?.trim());
  const total = list.length;
  // Web Speech synthesises as it speaks and has nothing to cache; reporting "done" is honest.
  if (providerId === 'webspeech' || !total) return { done: total, total, failed: 0 };

  const ctx = primeAudio();
  if (!ctx) return { done: 0, total, failed: total };

  const synth1 = providerId === 'piper' ? synthesizePiperSegment : synthesizeKokoroSegment;
  let done = 0;
  let failed = 0;
  for (const seg of list) {
    if (opts.signal?.aborted) break;
    try {
      await synth1(ctx, seg, { voiceName: opts.voiceName });
    } catch {
      failed += 1;
    }
    done += 1;
    if (opts.onProgress) opts.onProgress(done, total);
  }
  return { done, total, failed };
}

/**
 * How many of these segments are already synthesised. Lets the UI say "12 of 40 ready" instead
 * of a progress bar that jumps to full on a warm cache.
 */
export async function readyCount(segments, opts = {}) {
  const providerId = opts.provider || 'webspeech';
  const list = (segments ?? []).filter((s) => s?.text?.trim());
  if (providerId === 'webspeech') return list.length;
  let n = 0;
  for (const seg of list) {
    // Sequential on purpose: a cache probe is cheap and parallel IndexedDB reads gain nothing.
    if (await hasClip(cacheKey(providerId, opts.voiceName, seg.text))) n += 1;
  }
  return n;
}

/**
 * One clip, synthesised (or read from the cache) into the primed AudioContext, NOT played.
 *
 * For a caller that runs its own playback. The Listen page reads a long chat reply sentence by
 * sentence while synthesis runs ahead of it; speakSegments() cannot do that, because it makes
 * every segment before the first sound, which for a long reply on a phone is minutes of silence.
 * `speed` is Kokoro's own speaking rate (it keeps the pitch); Piper has none, so a Piper caller
 * applies speed as playbackRate.
 *
 * @param {string} text
 * @param {{provider: 'kokoro'|'piper', voiceName?: string, speed?: number}} opts
 * @returns {Promise<AudioBuffer|null>}
 */
export async function synthesizeClip(text, opts = {}) {
  const ctx = primeAudio();
  if (!ctx) throw new Error('no AudioContext');
  const seg = { text };
  if (opts.provider === 'piper') return synthesizePiperSegment(ctx, seg, { voiceName: opts.voiceName });
  if (opts.provider === 'kokoro') return synthesizeKokoroSegment(ctx, seg, { voiceName: opts.voiceName, speed: opts.speed });
  throw new Error(`synthesizeClip: ${opts.provider} makes no clips`);
}

/** Which compute the Kokoro model ended up on ('webgpu' or 'wasm'), or null before it has loaded. */
export function kokoroDevice() {
  return resolvedKokoroDevice;
}
