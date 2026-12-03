# CLAUDE.md: AFROTC page and Air Force Library

Loads when work touches `src/pages/afrotc/`.

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- (2026-11-17) **Every Air Force publication lives in the /AFROTC Air Force Library, hosted and searchable, never as a bare link.**
  Trey: *"I want the real DAFPAM, DAFI, etc etc, to all be on there accessible through astral project."* A new one = one entry in
  `src/pages/afrotc/library/pubCatalog.js` + the PDF in Drive `SupplementalCourseDocs/AFROTC/Publications/` + `npm run afrotc:pubs`.
  e-Publishing blocks scripts: never work around it; list the publication with the exact filename to save and tell him.

- (2026-11-17) **How-to's cover simple AND complex procedures, split by role** (falling in; reveille or retreat as each detail
  member; the full ORI). Det 855's own document wins over the regulation, every step cites its source, and anything Det 855 has
  not published goes under "Not confirmed for Det 855", never guessed. `howTos.test.js` fails on a citation that does not resolve.

- **A study document holds the CONTENT, not the working notes.** The Det 855 handbook page exists to be a virtual copy of his
  pocket handbook, and earlier agents filled it with "Trey's chain", "photo cut off", "Trey chose", source-hunting asides and a
  to-do list. Content docs under `src/pages/afrotc/docs/` and the study pages state the facts and, at most, one short line of
  status (✅ copied from the book, 📘 public sources, ⏳ not added). Process notes, who decided what, and next steps go in STATE.md
  or the chat, never in the document he reads. Never refer to him by name in app content. (2026-11-07)

- **Search every section, and let him preview before he navigates.** AFROTC search covers all pages (handbook, quizzes, briefs,
  lists, cards, roster, references, recitation); a result can be previewed in place and opened at the exact heading. A new AFROTC
  page or data file must be added to `getSearchIndex()` in `AfrotcApp.jsx`, or it is invisible to search. (2026-11-07)

- **Words he will memorize or recite (jodies, songs, creeds) come from a published written version, never from my own transcription
  of a recording.** Search for the written text first and copy it word for word with the source named. If no written version exists,
  say so plainly and mark the result "from listening, unconfirmed", line by line where unsure; never fill a garbled line with the
  "usual wording" and present it as what the recording says. Trey, after a speech-to-text pass on a cadence video came out wrong:
  *"i dont like that method if it is inaccurate."* (2026-11-10)
