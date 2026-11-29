# Listen (read chat replies aloud on the iPhone): ON THE BACK BURNER

Parked 2026-11-27 at Trey's request: *"It didn't work, and I don't have the patience to work on it right now, so I'll
have to come back to it."* Read this whole file before touching `/listen` again. Do not restart from scratch.

## What Trey wants (his requirements, all binding)
- He talks to Claude in the **Claude app on his iPhone**. A long reply should be **read back to him**.
- **Free.** No paid service, no API key.
- **Sounds normal.** "All default voices suck." The iPhone/Web Speech default voices are out.
- **Works on iPhone** (Safari / home-screen web app).
- **No push per use.** The tool gets its text at run time (paste, clipboard, URL), never a code change per reply.
- **Default voice: Kokoro "Bella" (`af_bella`)**, in caps when he said it.
- Implied by his rejections below: **near-instant start and no pauses between sentences.**

## What was built (live since commit dc9dec9, 2026-11-26)
| File | What it does |
|---|---|
| `ListenPage.jsx` / `Listen.css` | `/listen` page: Paste and read, sentence highlight with tap-to-jump, speed chips 0.9-1.5, voice picker, wake lock, How-to panel (incl. an iOS Back Tap Shortcut: Get Clipboard, URL Encode, open `https://astral-project.vercel.app/listen#t=<text>`), "Make an audio file" (WAV) |
| `speakable.js` (+10 tests) | Markdown reply to speakable sentences: drops emphasis/emoji, reads links by text and URLs by host, file paths by file name, arrows/dashes/ranges as words, skips code blocks, 40-260 char sentence chunks |
| `reader.js` | Plays sentence N while one worker synthesises ahead of the playhead (one ONNX session can't run two `generate()` at once) |
| `../shared/ttsEngine.js` | Added `synthesizeClip()`, a Kokoro speed option, and a WebGPU adapter probe |
| `public/listen.webmanifest` | Home-screen install as its own app |

**Not pushed (local only, in the working tree as of 2026-11-27):**
- WebGPU self-test in `ttsEngine.js`. It generates "Hello." on WebGPU and reloads on WASM if the audio comes back empty or NaN.
- Voice fallback chain in `reader.js`. If no sentence has ever been made, it drops Kokoro, then Piper, then the device voice, and writes a note saying why.
- A notes box with a "Copy the error" button in `ListenPage.jsx`.

These fix "fails and does nothing", but they do not fix the real problem below.

## What did NOT work, and why
1. **Kokoro in iPhone Safari.** Trey: *"It takes like 10-15s to try and download the voice then fails and does
   nothing."* Likely cause: q8 weights on WebGPU fail on iOS 26 Safari (kokoro-js recommends fp32 on WebGPU), and
   `navigator.gpu` can exist with no usable adapter. Not confirmed on his phone; no error text was captured.
2. **Even when Kokoro runs on the phone's CPU (WASM), it is too slow.** Measured in WebKit: **0.47x real time** (8.9 s
   to make 4.2 s of speech), and the model took 62.8 s to load. So the playback catches the synthesiser and pauses
   between sentences. **On-device neural TTS in Safari is not viable for instant, gap-free playback.**
3. **PC-made audio files** (Node Kokoro on his PC, 1.9x real time, so about half the reply's length to wait):
   rejected. Script saved at `trey-ops/listen/speak.mjs` (`node speak.mjs <in.md> <out.wav> [voice]`, needs
   astral-project's `node_modules/kokoro-js` and `speakable.js`).
4. **Phone page with pauses between sentences:** rejected. Trey: *"Neither of those are acceptable."*

Test-harness note: Playwright WebKit on Windows has **no Web Audio** (`AudioBufferSourceNode` undefined), so it can
time synthesis but cannot test playback. Only a real iPhone tests playback.

## Where it was left: two options offered, no answer yet
1. **Microsoft's free Edge "Read Aloud" neural voices** through the open-source `edge-tts` Python package (7.3.1 is
   installed on the PC). Sample sent to Trey: `en-US-AvaMultilingualNeural`, natural sounding. Plan: a Vercel Python
   function in `api/` streams MP3 to an `<audio>` element on `/listen`. That gives an instant start, no gaps, playback
   with the screen locked, and lock-screen controls.
   **Caveats Trey must accept first:**
   - It is **unofficial**. Microsoft actively blocks other clients, with an obfuscated `Sec-MS-GEC` token and a spoofed
     Edge-extension origin, so it **can break any day**.
   - **His reply text is sent to Microsoft.**
   - It is free and needs no key.
2. **Zero build:** iPhone Settings, Accessibility, Spoken Content: turn on Speak Selection (or Speak Screen) and download a
   **Siri / Premium** voice, then select a reply in the Claude app and tap Speak. Instant, on-device, inside the app.
   Unknown whether he tried it.

## Next time
Ask which option he picked or whether he tried the Siri voice. Do not re-propose Kokoro on the phone, PC-made files,
or the pauses version; all three were tested and rejected. Push the three unpushed fixes only when he says "push".
