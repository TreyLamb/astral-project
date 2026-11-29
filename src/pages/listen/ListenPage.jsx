import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HubLink from '../../components/HubLink';
import { primeAudio, listVoices } from '../shared/ttsEngine';
import { toChunks } from './speakable';
import { Reader } from './reader';
import './Listen.css';

// Free voices that run on the phone itself, the best-graded English ones in Kokoro v1.0's own voice
// card. Bella is the default because Trey chose it for this page (2026-11-26).
const KOKORO_VOICES = [
  { id: 'af_bella', label: 'Bella (US woman, default)' },
  { id: 'af_heart', label: 'Heart (US woman)' },
  { id: 'af_nicole', label: 'Nicole (US woman, soft)' },
  { id: 'bf_emma', label: 'Emma (British woman)' },
  { id: 'am_michael', label: 'Michael (US man)' },
  { id: 'am_fenrir', label: 'Fenrir (US man)' },
  { id: 'am_puck', label: 'Puck (US man)' },
  { id: 'bm_george', label: 'George (British man)' },
];
const PIPER_VOICES = [
  { id: 'en_US-hfc_female-medium', label: 'US woman' },
  { id: 'en_US-hfc_male-medium', label: 'US man' },
  { id: 'en_US-lessac-medium', label: 'US woman (Lessac)' },
  { id: 'en_US-ryan-high', label: 'US man (Ryan)' },
];
const ENGINES = [
  { id: 'kokoro', label: 'Kokoro', note: 'Most natural. About 90 MB the first time, then saved on the phone.' },
  { id: 'piper', label: 'Piper', note: 'Faster to start, a little flatter. About 60 MB the first time.' },
  { id: 'webspeech', label: 'iPhone voice', note: 'No download. Pick a Siri or "Premium" voice below if you have one installed.' },
];
const SPEEDS = [0.9, 1, 1.15, 1.3, 1.5];

const SETTINGS_KEY = 'lsn_settings_v1';
const TEXT_KEY = 'lsn_text_v1';
const DEFAULTS = { provider: 'kokoro', voice: { kokoro: 'af_bella', piper: 'en_US-hfc_female-medium', webspeech: '' }, speed: 1 };

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
};

function textFromHash() {
  const m = window.location.hash.match(/^#t=(.*)$/s);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
}

// A home-screen icon made from this page opens THIS page, not the site root: iOS reads the
// manifest and the apple title when "Add to Home Screen" is tapped.
function useOwnHomeScreenApp() {
  useEffect(() => {
    const link = document.querySelector('link[rel="manifest"]');
    const title = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prev = [link?.getAttribute('href'), title?.getAttribute('content'), document.title];
    link?.setAttribute('href', '/listen.webmanifest');
    title?.setAttribute('content', 'Listen');
    document.title = 'Listen';
    return () => {
      if (prev[0]) link?.setAttribute('href', prev[0]);
      if (prev[1]) title?.setAttribute('content', prev[1]);
      document.title = prev[2];
    };
  }, []);
}

// Keeps the screen on while reading. Safari stops a page's audio when the phone locks, and an
// unlocked screen is the simplest way to stop that happening mid-reply.
function useWakeLock(active) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return undefined;
    let lock = null;
    let cancelled = false;
    const grab = () => {
      navigator.wakeLock.request('screen').then((l) => {
        if (cancelled) l.release().catch(() => {}); else lock = l;
      }).catch(() => {});
    };
    const onVisible = () => { if (document.visibilityState === 'visible') grab(); };
    grab();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  }, [active]);
}

export default function ListenPage() {
  useOwnHomeScreenApp();
  const [text, setText] = useState(() => textFromHash() ?? load(TEXT_KEY, ''));
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...load(SETTINGS_KEY, {}) }));
  const [st, setSt] = useState({ index: 0, playing: false, paused: false, ready: 0, total: 0, error: null, waiting: false });
  const [editing, setEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [pasteNote, setPasteNote] = useState('');
  const [deviceVoices, setDeviceVoices] = useState([]);
  const [waitSecs, setWaitSecs] = useState(0);
  const [wavUrl, setWavUrl] = useState(null);
  const readerRef = useRef(null);
  const autoplayRef = useRef(false);
  const listRef = useRef(null);

  const chunks = useMemo(() => toChunks(text), [text]);
  const { provider, speed } = settings;
  const voice = settings.voice?.[provider] ?? DEFAULTS.voice[provider];

  useEffect(() => save(SETTINGS_KEY, settings), [settings]);
  useEffect(() => save(TEXT_KEY, text), [text]);

  useEffect(() => {
    const onHash = () => {
      const t = textFromHash();
      if (t != null) setText(t);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // A fresh Reader whenever the words or the voice change; its made clips belong to that voice.
  useEffect(() => {
    const r = new Reader({ chunks, provider, voiceName: voice, speed, onChange: setSt });
    readerRef.current = r;
    setSt(r.state());
    setWavUrl(null);
    if (autoplayRef.current && chunks.length) {
      autoplayRef.current = false;
      r.play(0);
    }
    return () => r.dispose();
  }, [chunks, provider, voice, speed]);

  useEffect(() => {
    if (provider !== 'webspeech') return;
    listVoices('webspeech').then((v) => setDeviceVoices(v.filter((x) => x.lang?.startsWith('en')))).catch(() => {});
  }, [provider]);

  useEffect(() => {
    if (!st.waiting) { setWaitSecs(0); return undefined; }
    const t = setInterval(() => setWaitSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [st.waiting]);

  useEffect(() => {
    const el = listRef.current?.querySelector('.lsn-on');
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [st.index]);

  useEffect(() => () => { if (wavUrl) URL.revokeObjectURL(wavUrl); }, [wavUrl]);

  useWakeLock(st.playing && !st.paused);

  const unlockAudio = useCallback(() => {
    primeAudio();
    // Without this, iPhone's silent switch mutes the page.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* older Safari */ }
  }, []);

  const playFrom = useCallback((i) => {
    unlockAudio();
    readerRef.current?.play(i);
  }, [unlockAudio]);

  const onMain = () => {
    const r = readerRef.current;
    if (!r || !chunks.length) return;
    unlockAudio();
    if (st.playing && !st.paused) r.pause();
    else if (st.paused) r.resume();
    else playFrom(st.index >= chunks.length - 1 && st.index > 0 ? 0 : st.index);
  };

  const pasteAndRead = async () => {
    unlockAudio();
    setPasteNote('');
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip?.trim()) { setPasteNote('The clipboard is empty. Copy the reply first.'); return; }
      readerRef.current?.dispose();
      window.history.replaceState(null, '', window.location.pathname);
      setText(clip);
      setEditing(false);
      // The new Reader is made by the effect above, and starts itself when it sees this flag.
      autoplayRef.current = true;
    } catch {
      setPasteNote('The phone did not allow the paste. Tap the box below and paste there instead.');
      setEditing(true);
    }
  };

  const makeWav = () => {
    const blob = readerRef.current?.toWav();
    if (blob) setWavUrl(URL.createObjectURL(blob));
  };

  const setProvider = (id) => setSettings((s) => ({ ...s, provider: id }));
  const setVoice = (id) => setSettings((s) => ({ ...s, voice: { ...DEFAULTS.voice, ...s.voice, [s.provider]: id } }));
  const setSpeed = (v) => setSettings((s) => ({ ...s, speed: v }));

  const allReady = provider !== 'webspeech' && st.total > 0 && st.ready >= st.total;
  let status = '';
  if (st.waiting && st.ready === 0) status = `Getting the voice ready… ${waitSecs}s. The first time downloads it; after that it starts in a few seconds.`;
  else if (st.waiting) status = `Making the next sentence… ${waitSecs}s`;
  else if (st.total) status = `Sentence ${Math.min(st.index + 1, st.total)} of ${st.total}${provider !== 'webspeech' ? ` · ${st.ready} made` : ''}`;

  const paras = [];
  chunks.forEach((c, i) => {
    (paras[c.para] ??= []).push({ ...c, i });
  });

  const voices = provider === 'kokoro' ? KOKORO_VOICES : provider === 'piper' ? PIPER_VOICES
    : deviceVoices.map((v) => ({ id: v.name, label: v.name }));

  return (
    <div className="lsn-app">
      <header className="lsn-bar">
        <HubLink className="lsn-hub" />
        <h1>Listen</h1>
        <button type="button" className="lsn-icon" onClick={() => setShowHelp((v) => !v)} aria-expanded={showHelp}>How to</button>
        <button type="button" className="lsn-icon" onClick={() => setShowSettings((v) => !v)} aria-expanded={showSettings}>Voice</button>
      </header>

      {showHelp && (
        <section className="lsn-panel">
          <h2>Reading a Claude reply</h2>
          <ol>
            <li>In the Claude app, press and hold the reply and tap <b>Copy</b>.</li>
            <li>Open this page (add it to your Home Screen once: Share, then <b>Add to Home Screen</b>).</li>
            <li>Tap <b>Paste and read</b>, then tap the <b>Paste</b> bubble the iPhone shows.</li>
          </ol>
          <h2>Faster: double-tap the back of the phone</h2>
          <p>Make a Shortcut once, in the Shortcuts app, with these four actions:</p>
          <ol>
            <li><b>Get Clipboard</b></li>
            <li><b>URL Encode</b> (encode the Clipboard)</li>
            <li><b>Text</b>: <code>https://astral-project.vercel.app/listen#t=</code> followed by the URL Encoded Text</li>
            <li><b>Open URLs</b> (open the Text)</li>
          </ol>
          <p>Then Settings, Accessibility, Touch, <b>Back Tap</b>, Double Tap, and pick that Shortcut. After that: copy the reply, double-tap the back of the phone, tap Play.</p>
          <p className="lsn-dim">The words stay on your phone. The voice runs on the phone itself, so nothing is sent anywhere and it costs nothing. Keep this page open while it reads; the screen stays on by itself.</p>
        </section>
      )}

      {showSettings && (
        <section className="lsn-panel">
          <div className="lsn-seg" role="radiogroup" aria-label="Voice engine">
            {ENGINES.map((e) => (
              <button key={e.id} type="button" role="radio" aria-checked={provider === e.id}
                className={provider === e.id ? 'lsn-pick' : ''} onClick={() => setProvider(e.id)}>
                {e.label}
              </button>
            ))}
          </div>
          <p className="lsn-dim">{ENGINES.find((e) => e.id === provider)?.note}</p>
          <label className="lsn-field">
            Voice
            <select value={voice} onChange={(e) => setVoice(e.target.value)}>
              {provider === 'webspeech' && <option value="">Phone default</option>}
              {voices.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </label>
          {provider === 'webspeech' && (
            <p className="lsn-dim">Better iPhone voices are free: Settings, Accessibility, Spoken Content, Voices, English, then download a Siri voice or one marked Premium.</p>
          )}
        </section>
      )}

      <div className="lsn-main">
        <button type="button" className="lsn-paste" onClick={pasteAndRead}>Paste and read</button>
        {pasteNote && <p className="lsn-note">{pasteNote}</p>}

        {(editing || !chunks.length) && (
          <textarea className="lsn-text" value={text} placeholder="Or paste the reply here."
            onChange={(e) => setText(e.target.value)} rows={8} />
        )}

        {chunks.length > 0 && (
          <>
            <div className="lsn-controls">
              <button type="button" onClick={() => playFrom(Math.max(0, st.index - 1))} aria-label="Previous sentence">⏮</button>
              <button type="button" className="lsn-play" onClick={onMain}>
                {st.playing && !st.paused ? 'Pause' : st.paused ? 'Resume' : 'Play'}
              </button>
              <button type="button" onClick={() => playFrom(Math.min(chunks.length - 1, st.index + 1))} aria-label="Next sentence">⏭</button>
            </div>
            <div className="lsn-speeds" role="radiogroup" aria-label="Speed">
              {SPEEDS.map((v) => (
                <button key={v} type="button" role="radio" aria-checked={speed === v}
                  className={speed === v ? 'lsn-pick' : ''} onClick={() => setSpeed(v)}>
                  {v}×
                </button>
              ))}
            </div>
            <p className="lsn-status" aria-live="polite">{status}</p>
            {st.notes?.length > 0 && (
              <div className="lsn-note">
                {st.notes.map((n, k) => <p key={k}>{n}</p>)}
                <p>Now using {st.provider === 'piper' ? 'Piper' : 'the iPhone voice'}. {st.provider === 'webspeech' && !st.playing ? 'Tap Play.' : ''}</p>
                <button type="button" className="lsn-link" onClick={() => navigator.clipboard?.writeText(st.notes.join(' ')).catch(() => {})}>Copy the error</button>
              </div>
            )}

            {allReady && !wavUrl && (
              <button type="button" className="lsn-wav" onClick={makeWav}>Make an audio file (plays with the screen locked)</button>
            )}
            {wavUrl && (
              <div className="lsn-wavbox">
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <audio controls src={wavUrl} />
                <a href={wavUrl} download="reply.wav">Save the file</a>
              </div>
            )}

            <article className="lsn-read" ref={listRef}>
              {paras.map((p, pi) => (
                <p key={pi}>
                  {p.map((c) => (
                    <span key={c.i} className={c.i === st.index ? 'lsn-on' : c.i < st.index ? 'lsn-done' : ''}
                      onClick={() => playFrom(c.i)}>
                      {c.text}{' '}
                    </span>
                  ))}
                </p>
              ))}
            </article>
            {!editing && (
              <button type="button" className="lsn-link" onClick={() => setEditing(true)}>Edit the text</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
