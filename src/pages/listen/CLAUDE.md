# CLAUDE.md: Listen (read replies aloud)

Loads when work touches `src/pages/listen/`. Read `BACKBURNER.md` here first.

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- 2026-11-26 (Trey: "All default voices suck. it needs to be free. it has to sound pretty normal ... It has to work on iphone"): **anything read aloud uses a free neural voice that runs on the device** (Kokoro first, Piper second, via `src/pages/shared/ttsEngine.js`), never the phone's default voice and never a paid or keyed cloud voice. It must work in iPhone Safari. Chat replies are read on `/listen`, and its default voice is **Kokoro Bella (`af_bella`)** (Trey, same day: "MAKE THE DEFAULT BELLA").
