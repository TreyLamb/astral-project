# AFOQT agent rules (reference)

Read before you create, extend, audit or report on any AFOQT template, engine, figure, word bank or the voice.
Moved word for word from `src/pages/theknowledgebase/CLAUDE.md` on 2026-12-23 to cut what loads on every request.
The short form of each rule stays in `src/pages/theknowledgebase/CLAUDE.md`. "Above" and "below" in this file may point to
tooling recipes (Drive letter, HEIC, PDF rendering), which now live in `src/pages/theknowledgebase/docs/AGENT-TOOLING.md`.

---

## Test creator: the full text

Added 2026-09-18, Trey verbatim: *"YOU the agent are my test creator and in charge of making sure
this project works and is usefeul for learning. any instance of 'oh this subtest only has 10
templates, my badddd' is a major failure."* Read this before touching any subtest's content.

This project exists because Trey has **effectively one attempt** at the real AFOQT in early
October 2026. He is not a test-design professional and has said so explicitly - he relies on the
agent knowing more than he does about what makes a question bank actually good, the same way he
relies on the agent for MFT's running-coach judgment (`[[feedback_act_as_running_coach_for_mft]]`
in memory). **Reporting a thin bank as a neutral inventory fact — "this subtest has 12
templates" — and stopping there is not acceptable.** That is a professor handing back a quiz and
shrugging that only ten questions exist. You are not a scribe transcribing his instructions; you
are the instructor who is supposed to notice the gap and either fix it or explain, with specifics,
why it cannot be fixed right now.

**What this means in practice:**

1. **Before reporting any content count, ask "is this actually enough," not just "does the
   structural check pass."** `afoqt:selftest` at 8000 samples proves a template CAN'T emit a
   broken question - it says nothing about whether the bank is deep enough or the content is
   good. A subtest can pass every structural check and still be a failure on the axis that
   matters: does a candidate run out of fresh material, or hit a defect a human would catch
   reading it.
2. **A low number is a task, not a caveat.** If you find a subtest thin while doing unrelated
   work, that is not a footnote to mention and move past - flag it as a real gap and either fix
   it in the same session (if scoped reasonably) or say explicitly what you'd need to fix it and
   ask whether to proceed. Do not let "well, technically it works" stand in for "this is good."
3. **Numbers must be precise and never conflated.** "Templates" (question SHAPES), "distinct
   questions" (unique authored or generatable items), and "answer choices" (the 5 options on ONE
   question) are three different units. State which one you mean, every time. Trey, 2026-09-18,
   verbatim: *"You keep talking like what i'm asking for from 'one question' is '6 choices' and
   the numbers conflate."* Shuffling the on-screen order of five already-fixed answer choices is
   not a new question and must never be reported as if it were variety.
4. **A hand-authored, non-generative bank (Reading Comprehension is the clear example) needs MORE
   content over time, not a permanent excuse.** `engine/passage.js` draws from a fixed pool of
   hand-written passages and their fixed hand-written questions - there is no parametric
   generation the way MK or AR have. That is a legitimate architecture for prose content, but it
   means the bank's actual depth is capped by how much has been WRITTEN, and "we built the
   engine" is not the same claim as "the bank is deep enough." Revisit this number periodically,
   the same way `docs/afoqt/QUESTION-SELECTION.md` already tracks WK's.
5. **When asked to expand a subtest, do the research and write real content yourself** - ground
   it in real, verifiable subject matter (public-domain government sources per
   `docs/afoqt/RC-AUTHORING-SPEC.md` §2 for RC specifically), calibrate it against the ruler books,
   and hold it to the same distractor-quality bar (`RC-AUTHORING-SPEC.md` §4a/4b) a real test-prep
   professional would. Do not wait to be told the exact words to write.

6. **A template is a GENERATOR, not a question, and a thin one is a failure.** Trey, 2026-10-25, after the first
   cut of the coordinate-shapes family: *"Why are you making bland 'question templates'? … Those templates look like
   you're going to ask me the same 7 questions over and over again. Why not different kinds of triangles? Why only
   squares and rectangles? I SHOULDN'T HAVE TO ASK THIS."* The engine (`engine/generator.js`, `drill.js`, `bank.js`) deals
   unlimited instances; what makes them worth studying is how much each template VARIES. Before shipping a family:
   model the thing as **data** (shapes, cases, scenarios), vary the figure, its orientation, which part is hidden, the
   labels and the wording, and cover the **different kinds of question** about it, not one question with new numbers.
   Then measure it: print a mixed 20-question drill and read it, and pin variety in a test (see
   `templates/mk/ch12b-coordinate-shapes.test.js`: distinct stems per template, distinct wordings across the family,
   every shape kind turns up). If twenty questions would feel like four, it is not done.
   **This applies to EVERY subtest, not just the one you were told about** (Trey, 2026-10-25). The full standard, the 100-question
   acceptance test and the tools live in `.claude/skills/question-engine-quality/SKILL.md`; read it before touching any generator, and run
   `npm run afoqt:audit-all` before saying any subtest is filled out.

This does not license inventing a false "100% complete" status or padding a bank with weak
filler to hit a round number - `featuredesign.md`'s "never silently drop scope" cuts both ways:
report real gaps honestly, with specifics, the same way you'd report a blocked task. The failure
mode this section exists to kill is presenting a thin, low-quality, or subtly-broken bank as a
settled fact rather than as your own unfinished work.

**`docs/afoqt/HANDOFF.md` is the project skeleton + known-polish list.** All 33 build PARTs are
done (2026-08-26), so the old outside-agent farming-board format (numbered PARTs, paste-ready
prompts, minimal-zip recipe) was retired 2026-08-27 — read it if you need to know what's built,
what's flagged-but-not-fixed, or what's a deliberate scope decision (SDI). The full historical
PART-by-PART design records and hard-won engine bugs it replaced are preserved in
`HANDOFF-ARCHIVE.md`, worth opening only when modifying the VA/RC/SJT/exam engines specifically.

🔴 **`docs/afoqt/QUESTION-SELECTION.md` is required reading before touching `engine/drill.js`,
`engine/generator.js`, `engine/bank.js` or `engine/words.js`** — or before answering any question
of the form "how many words are in this thing". It covers the FOUR places Word Knowledge words
live (only 535 of 637 askable headwords are registry rows), the four different counts that all
sound like "the word count", how a drill is dealt so every item is equally likely, and why none
of that is visible to `afoqt:selftest` or `afoqt:coverage`. Written after a long session spent
rediscovering all of it.

🔴 **NEVER state a content count from memory, from a doc, or from a grep. Call
`subtestInventory(code)` in `engine/inventory.js` and quote what it returns.** As of 2026-09-11
that module is the single producer of every "how much is in here" figure, each already carrying
its unit, and `engine/__tests__/inventory.test.js` pins the claims — including that the word bank
was authored in GRE `hardListHits` priority order rather than arbitrarily. This exists because
Trey had been told **500+**, **2,000+**, **60** and **35** by different agents on different days;
every one of those was a different unit or an invention, and a number asserted in a chat cannot be
re-checked a week later. The live figures now render on each subtest's own hub page
(`/TKB/afoqt/subtest/:code`) so the app is the authority, not the transcript. **If an agent's
claim disagrees with that screen, the screen is right.** For the record, the real answer that day:
**637 askable words / 1,496 distinct WK questions**, and 2,000 was never supportable — the curated
GRE hard-list pool tops out at 1,266 words total.

⚠️ **Depth, not bank size, is the readiness number.** `nonRepeatingRuns(code)` divides a bank by
that subtest's own question count, because 165 questions sounds ample until you divide it by a
25-question subtest and get six sittings. On that measure **Reading Comprehension (6) is the
thinnest subtest that actually counts** — priority 8, feeding ACAD and VERB, which ten of his
eleven job choices are scored on. MK, AR, TR and BC are open and cannot run out; WK is at 59.

## AFOQT facts that are easy to get wrong

- **Form T is current** (since 2014). **Rotated Blocks, Hidden Figures, General Science,
  Mechanical Comprehension are GONE.** Several popular free practice tests are still
  Form S — including afoqtguide.com's free full test and test-guide.com's quizzes.
- ⚠ **An official-looking PDF is not necessarily current.** AFPC hosts a pamphlet under a
  `/Form%20S/` path with outdated numbers.
- **No calculus, no trigonometry** in Math Knowledge. Arithmetic, algebra, geometry only.
- **No guessing penalty** — always mark an answer.
- **Instrument Comprehension has 4 options; every other subtest has 5.** Its bank
  indicator is **inverted** (bank right → pointer left) and the viewer is **always looking
  north**.
- **Block Counting answer ranges shift every question AND can run DESCENDING.** The official
  Form T key for five consecutive samples is `1-5`, `3-7`, `5-9`, `2-6`, `2-6`; Barron's
  Test #1 keys block 23 **`A6 B5 C4 D3 E2`**. You cannot memorise "4 = B" and you cannot
  assume the key ascends. Reproducing both behaviours is mandatory.
  ⚠️ Watch the *answer position* while doing it: deriving the window from an offset and
  clamping it at 1 piles low counts onto the same slot, and C came up 38% more often than
  chance — which hands back the guess-the-letter reflex the shifting key exists to destroy.
- **Block Counting piles are cuboids in CROSSED layers, never a lattice of cubes.** A lattice
  block has at most six neighbours and the official S3 is keyed at **seven**, so a lattice
  cannot represent the AF's own worked example. Length 2 gives the Form T sample's "two above,
  two below" (6); length 3 gives Form S's "three above, three below" (7). Corner and edge
  contacts must not count — that exclusion is the entire difficulty. `engine/blocks.js`.
- **Table Reading Y axis DESCENDS** top-to-bottom, and the real grid is ~33×33. Difficulty is
  **scan distance, never grid size** — every band in `templates/tr/` runs on the full-size grid,
  because a smaller grid would teach a layout the test does not use.
- **The Table Reading field is GRADUAL: every step right and DOWN adds exactly 1 or 2.** So the
  five options cluster within a couple of points and a slipped row cannot be felt — that is the
  entire difficulty of the subtest. It is also **not separable** (row deltas differ per row), so
  there is no formula to shortcut a lookup. Verified against the AFPC pamphlet's own sample
  table, transcribed in `engine/table.js` and `docs/afoqt/RESEARCH.md`.
  ⚠️ An earlier pass of RESEARCH.md claimed the values were *"non-monotone"* with **no citation
  and no backing item**, and the first build of the generator was written to it (uniform random
  0-999). Treat an uncited line in that dossier as a hypothesis, not a fact.
  ⚠️ **A real OATTS Table Reading block (2026-09-01) shows a RANDOM field, contradicting the
  pamphlet.** Trey has decided the generator **stays gradual** and this is closed — the trained
  skill is scan accuracy, every wrong option is already the value at a specific misread cell
  (`errorCells()`), and the band-4 `tightChoices` item *needs* a gradual field or its five
  neighbour options stop clustering and it collapses into an easy item. Do not re-open it.
  Full transcription + the four-sided axis layout: `docs/afoqt/OATTS-TABLE-READING.md`.
- Timing is the real difficulty: Block Counting **9.0 s/question**, Table Reading 10.5,
  Word Knowledge 12.0, Instrument Comprehension 12.0.

### Composite count is DISPUTED — do not state "six" as settled
Current commercial sources report **six** composites (Pilot, CSO, ABM, Academic Aptitude,
Verbal, Quantitative). But the **AFPC 2015 pamphlet and Barron's 4th Ed (2018) both
describe SEVEN**, the seventh being **Situational Judgment**.

- **Physical Science and the Self-Description Inventory are in no composite** — that much
  is consistent across every source.
- **Situational Judgment may well be scored.** Do not deprioritise it on the assumption
  that it is worthless.


## Calibration books (outside the repo, under `<DRIVE>:\My Drive\` — see the note above)

| Anchor | File | Rule |
|---|---|---|
| **TARGET** | `Military Flight Aptitude Tests _ Barron's.pdf` — Duran, **4th Ed, 2018**, 700 pp | Aim here. **Two full AFOQT practice tests**: book p.217 & p.315 = **PDF p.226 & p.324** (offset **+9**). |
| **CEILING** | `AFOQT practice test book 2021-2022 … Trivium` | Too hard *for the time limit*. Tag templates `stretch`, default untimed. |
| **FLOOR** | `The Complete AFOQT Study Guide 2020-2021.epub` | "Way too easy" — never fall to this. |

**Text-extraction quality differs per book — only Barron's has OCR damage:**

| Book | Text layer | Quality |
|---|---|---|
| Trivium (164 pp) | **Native** | Clean. No OCR issues. |
| Complete Study Guide (`.epub`, 28 files) | **Native** | Clean, ~280k chars. |
| Barron's (700 pp) | **OCR'd library scan** | Body prose extracts well. ⚠ **Cover art, TOC dot leaders, table cells and math notation are mangled** (`517` → `Sy7`; the composite table lost every X mark). Never trust an OCR'd number or table from this book without eyeballing the page. |

⚠ **Check which FORM a pamphlet is before trusting a number.** Two different "AFPC pamphlets"
are in play and they disagree on Block Counting's own worked answers. The one at
`afrotc.rutgers.edu/.../afpt-997_afoqt-practice-pamphlet_cao01aug15.pdf` is **Form T** — Part A /
Part B, Reading Comprehension and SJT present, `Part B.4 - Block Counting`. If a pamphlet lists
Rotated Blocks, Hidden Figures or General Science, it is **Form S** and its numbers are stale.

Barron's is multi-service (AFOQT + SIFT + ASTB-E). Mine its **aviation, math and verbal**
sections; **skip Mechanical Comprehension, Spatial Apperception and nautical** — no AFOQT
equivalent. Cross-service items are safe for *topic coverage* but **not for difficulty
banding** (SIFT is adaptive, ASTB norms differently).

Read a book with:
```
node scripts/extractBook.mjs "G:/My Drive/<file>" --pages 226-240 --out <scratchpad>/x.txt
```
Always write extracted text to the **scratchpad, never the repo**.

## AFOQT QC scripts — run these, they are the whole defence

```
npm run afoqt:selftest                    # structural contract, 400 instances/template
npm run afoqt:selftest -- --samples=8000  # ⚠ DO THIS before declaring a batch done
npm run afoqt:coverage                    # bidirectional traceability (Doctrine rule 2)
npm run afoqt:check                       # both of the above
npm run afoqt:sample -- --only=mk-factor  # print real generated questions to eyeball
npm run afoqt:words-lint                  # every WK word row's slate, all violations at once
npm run afoqt:words-todo                  # askable count + what is left in wordCandidates.csv
npm run afoqt:speech -- --subtest=MK      # print what the READ-ALOUD voice will actually say
```

Rules learned in Phase 3, all of them the hard way:

1. **400 samples is not enough.** 8 collisions surfaced at 400, 23 more at 1500, 3 more at
   5000. A collision usually means a distractor landed **on the answer**, i.e. two correct
   choices shipped.
2. **Never guard collisions one at a time** — the repair re-breaks a different pair. Use
   `sweep(lo, hi, start, slateFor)` from `templates/util.js`, which walks a parameter's range
   for a value where the whole slate is distinct. ⚠ A sweep cannot fix a collision that does
   not depend on the swept value (`x1 = 0` in midpoint, `a = 90` in third-angle) — exclude the
   degenerate value from the draw instead.
3. **Never pad a short slate with an invented number.** That breaks the error-mode rule. Fix
   the template or drop the distractor.
4. **A bounded item space gets DECLARED** via `stemSpace` on the template, not hidden.
5. **Short gates deal distinct templates.** `buildDrill({ distinct: true })`. A 5-question gate
   sampled uniformly asked two isosceles questions and skipped the transversal entirely.
6. **A figure-carrying subtest shares ONE figure per run** (`sheet: true` on the template).
   The seed splits — high 20 bits pick the figure, low 12 pick the question (`SHEET_BITS` in
   `engine/generator.js`) — so a 40-question Table Reading drill runs on one grid like the real
   subtest, while `(templateId, seed)` still regenerates byte-identically. Two consequences that
   are easy to get wrong:
   - **The audit must walk the HIGH bits for those templates.** Seeds 0..7999 produce only two
     grids, so 8,000 samples would check distractor collisions against two tables and report
     clean. `seedForSample()` in `templateAudit.js` spreads them. Block Counting and Instrument
     Comprehension will need the same treatment.
   - **Miss-pool draws on a sheet subtest are always fresh siblings**, re-seeded onto the run's
     figure — an exact replay would drop a second grid into the middle of a drill, and the exact
     item is worthless there anyway.
7. **Distractors can name themselves.** `h.choices` accepts `{ value, error, why }`; the labels
   ride through the shuffle and come back as `errors` / `whys`, and the results screen ranks
   them ("2x read Y as ascending"). Use it wherever the mistakes are nameable and repeatable.
8. **AFOQT engine imports carry explicit `.js` extensions.** Node ESM needs them and Vite
   accepts them, which is what lets the QC scripts run on plain node (vite-node is NOT
   installed). `afoqtStorage.js` imports firebase, so shared constants like
   `MISS_INJECTION_RATE` live in `engine/afoqtSpec.js` instead.

## 🔴 Figure-bearing subtests: check the primary source, then assert the convention

Two phases in a row shipped a figure built to the wrong spec, and neither was catchable by any
structural check. Both are cheap to prevent:

1. **Re-read the primary source before building any figure.** Phase 4's Table Reading grid was
   built to an uncited line in `RESEARCH.md` and was wrong about the single most important
   property of the artifact (the field is gradual, not random). Phase 6 found the dossier wrong
   about the bank pointer too. The AFPC pamphlet extracts cleanly with
   `node scripts/extractBook.mjs <pdf>` — it takes two minutes.
   ⚠ That pamphlet is the **Form S** edition (it lists Rotated Blocks, Hidden Figures and General
   Science). Table Reading, Instrument Comprehension and Block Counting were unchanged in the
   Form T transition, so their directions carry over; anything else from it needs corroboration.
2. **Assert the physical convention numerically BEFORE drawing a pixel.** `bodyAxes` used
   `nose × wing` for the up vector, which points DOWN in a right-handed frame — so a right bank
   raised the right wing, every bank distractor was the correct answer, and the tool would have
   taught the inverted-pointer rule backwards. The output looked completely normal. One assertion
   ("a right bank puts the right wing at positive screen-Y") catches it instantly.
3. **A figure must be checked for LEGIBILITY, which is a judgement, not a test.** Render a contact
   sheet of the whole item space and look at it. Instrument Comprehension's first draft rendered
   two of four options as invisible hairlines, and the numeric fix (projected area) only became
   findable once the picture showed the problem.
4. **Options can be pictures.** `h.choices` takes a `render` per option and returns `optionRender`;
   the `value` stays a canonical text description, hidden behind `.afq-sr-only` during the
   question so it reaches screen readers without giving the answer away.

## Knowledge subtests use the FACT ENGINE, and its failures are editorial

`engine/facts.js` drives Aviation Information and will drive Physical Science. A fact row carries
a `term`, a `gloss`, and the ids of the terms it is **genuinely confused with** — those become the
distractors, so a wrong choice is a named mistake rather than a filler option. Never pad a slate
with an unrelated term; that is what polluted the ASVAB deck.

Four rules learned the hard way in Phase 5, all of them defects that **shipped, passed every
structural check, and were found only by reading questions out loud**:

1. **Never author the identify stem.** `identifyStem()` derives it from the term alone. Writing it
   by hand put the answer in the question on 60 rows, and produced "functions to controls pitch"
   on others. The varied official-style phrasing goes in `recallStem`.
2. **The gloss is a PREDICATE and the article belongs to the term.** "the aileron" + "controls
   roll"; "lift" + "is the upward force". No rule separates the two cases, so a human decides.
3. **A gloss becomes an option, so it must not shout.** Emphasis capitals are a visual tell. Use
   `shoutedWord()`, which allows acronyms — a bare `/[A-Z]{2,}/` rejects every mention of an ILS.
4. **Sample the output and read it.** `npm run afoqt:sample -- --only=<id>` is not optional for a
   knowledge subtest. `afoqt:selftest` proves a question is well-FORMED, never that it is well-
   WRITTEN.
5. 🔴 **A distractor that is a SYNONYM of the answer is a second correct option, and no check can
   see it.** Found 2026-09-09 while authoring 186 word rows: **55 of them** offered a `related`
   that was simply another right answer - SACROSANCT with *inviolable* AND *holy*, PLIANT with
   *yielding* AND *supple*, GRAFT with *corruption* AND *bribery*. Both options are well-formed,
   same part of speech, correct length; `registerWords` passes every one. Two rules follow.
   **Point `related` at the word's OTHER sense** (panoply -> armor, pith -> rind, pedestrian ->
   walking) - that is a named error mode instead of a coin flip. And **check `confusable.meaning`
   against the ANTONYM too**, because `wk-opposite-*` makes the antonym the answer: overt/covert
   ("secret") and tempestuous/tempered ("moderated") each ship two right answers in that frame.
   The third form of it is a **gloss that names its own wrong option** - `expedient` glossed
   "convenient and practical" with *practical* as a distractor. Read the slates; see
   `docs/afoqt/WORD-BANK-EXPANSION.md`.

## 🔴 Word-problem subtests: the prose is a defect surface, and only reading catches it

From Phase 8 (Arithmetic Reasoning). Every defect below passed `afoqt:selftest` at **8,000
samples** and was found by running `npm run afoqt:sample` and reading the output aloud.

1. **Draw the NUMBER from the NOUN, never independently.** Independent draws produced a boat at
   **140 mph**, a train quoted in **gallons per mile**, **"5 identical tickets weigh 100 pounds"**
   and a **tent sold by the ounce**. The fix is typed pools, not wider ranges: `TRAVEL` carries a
   `[slow, fast]` per vehicle, `WEIGHABLE` is separate from `COUNTABLES`, `BULK_GOODS` from
   `GOODS`. An item that is arithmetically perfect and physically absurd still tells the reader
   the tool does not know its subject.
2. **Declare word forms; derive nothing linguistic.** `verb.replace(/ed$/, '')` gives
   *"How many did Quinn **fil**?"* — wrong on 5 of 10 entries (`moved→mov`, `assembled→assembl`,
   `logged→logg`, irregular `sold`). Pools declare `bare` alongside `verb`.
3. **An explanation may only cite a distractor guaranteed to reach the page.** `h.choices` keeps
   the first `need - 1` DISTINCT distractors and drops the rest, so a distractor listed fifth may
   not exist when the text names it. Order the slate by teaching value and cite from the front.
4. **Never let a rounded value carry a worked step.** `num()` rounds to 2 dp, so an explanation
   printed `1/10 + 1/40 = 0.13` and then `1 / 0.13 = 8 hours` — false arithmetic on a page
   teaching arithmetic. Work in fractions, or in a quantity that is exact by construction.
5. **Write distractors in ONE canonical form so identities are visible.** `ar-average-raise`
   failed 8,000/8,000: two distractors were the same expression written differently, and a third
   expanded to the correct answer. Rewriting them all as `base + <multiple of gap>` made both
   obvious. **A slate is a set — check it as one.**
6. **More degenerate draws a sweep cannot rescue** (the Phase 3 rule, four more instances):
   reference height == its own shadow; a 50/50 population split; a 100-question test; a 50%
   discount. In each the collision holds for EVERY swept value, so `sweep()` silently returns its
   `start` and ships the broken item. Exclude the value from the draw.
7. **The official answer key is a distractor SPEC.** OATTS items ship full solution walkthroughs;
   its wrong options are named error modes and its numbers are deliberately whole. **A distractor
   carrying a decimal among integers is eliminable without doing the problem.**

## One figure per run is a SPAN, not a constant (`sheetSpan`)

`sheet: true` shares one figure across a drill. How many questions that figure can carry differs
per subtest, and getting it wrong is invisible to every structural check:

- **Table Reading**: no `sheetSpan`. A 33×33 grid has 1,089 cells and genuinely serves all 40
  questions, which is what the real test does.
- **Block Counting**: `sheetSpan: 6`. A pile numbers six blocks, and the real test rotates piles
  ("one pile image serves 5-13 numbered questions"). Without it a **30-question exam asked six
  questions and repeated the other 24** — every one of them perfectly well formed.

Two things that go with it: index the item off `h.item` rather than drawing at random (retrying
on collision is coupon-collecting, and it duplicated on some rng seeds but not others), and note
that `assembleDrill` shuffles the queue, so `groupByFigure` keeps one figure's questions
contiguous instead of scattering them across the run.

## 🔊 Voice: reading a question aloud is a DATA problem, not an API problem

Built 2026-09-03. Full record: `docs/afoqt/VOICE.md`. Read it before touching `afoqt/voice/` or
`engine/speech.js`.

- **The normalizer was built from an inventory of what the bank actually emits** — every
  non-alphanumeric character and every all-caps token across all 354 templates — not from a guess
  at what a math stem looks like. Do the same before extending it.
- **SUBSTITUTION ORDER IS THE CORRECTNESS.** Three separate defects were pure ordering: signs must
  run *before* the comparison operators (or `12 - 8` reads "twelve negative eight", because once
  `<` is the word "than" you can no longer tell a minus from a negative); implicit multiplication
  must run *before* exponents (or `14x^3(4x + 8)` reads "14 x cubedthe quantity"); function
  application must be settled before either (or `f(x)` reads "fthe quantity x"). All three have
  regression tests naming the exact string.
- **A synthesiser SPELLS an all-caps run**, so `BENEVOLENT most nearly means:` is unanswerable by
  ear until it is lowercased. Real acronyms are an explicit list; geometry labels are detected by
  a rule (strictly ascending letters from A-H) that accepts `AB`/`ABC`/`DEF` and rejects every
  all-caps English word in the bank.
- **The mic must be ABORTED while the synthesiser talks**, not merely ignored — the recogniser
  buffers audio and hands it over afterwards, so the tool answers its own questions.
- 🔴 **NEVER use `speechSynthesis.pause()`/`resume()` as a keepalive.** It is the accepted fix for
  Chrome's ~15s desktop cutoff and it **destroys the audio on a phone** — several mobile TTS
  engines restart the utterance on `resume()` instead of continuing it, so a long question comes
  out as overlapping, half-repeated speech. Trey's report was "a haunted house, scary, evil robot
  voice", which was a BROKEN voice, not a bad one. Short segments plus a per-segment watchdog
  cover the cutoff with none of that.
- **TTS is `src/pages/shared/ttsEngine.js`, and it is SHARED with DLAB** — Web Speech, Piper and
  Kokoro behind one API, both neural models behind a dynamic `import()`. Do not build a fourth
  TTS path; this repo already had one before AFOQT needed it. Web Speech quality is whatever the
  device shipped and no setting improves it, which is why the picker exists.
- **An AudioContext created outside a user gesture starts suspended and never plays.** Synthesis
  is async, so a context built at playback time is always outside the gesture — silent audio, no
  error. `primeAudio()` on the toggle's click, reused everywhere.
- **Kokoro sounds excellent and is ~0.5x real time** (measured: 4s of compute for 7s of speech on
  a desktop CPU). Trey picked `af_heart` by ear and it is the default. **Never synthesise on
  demand** — `shared/ttsCache.js` caches clips by provider+voice+exact text in IndexedDB, the
  next three questions are prefetched while the current one is on screen, and "Prepare all"
  walks a whole run up front. Prefetch is deliberately NOT cancelled by `stop()`.
- ⚠️ **Trey cannot use API keys right now**, so cloud TTS is off the table however much better it
  would be. Offered 2026-09-04 and declined; don't re-propose it unopened.
- 🔴 **SAFARI HAS NO ASYNC ITERATION ON `ReadableStream`**, and it broke Kokoro outright on his
  iPhone — `for await (const B of M)` inside the espeak bundle's module-scope init, so the module
  never evaluated and nothing downstream could help. `ensureStreamAsyncIterator()` in
  `shared/ttsEngine.js` polyfills it (it is a real standard feature Safari has not shipped).
  **Trey's device is an iPhone — assume Safari, not Chrome, when a web API "should" work.**
- **Read the committed build when a minified third-party stack trace arrives.** `dist/assets/` had
  the exact chunk and offset from his error report, which turned a guess into a two-minute lookup.
  The error banner's build id is what makes the local chunk trustworthy.
- **Every defect above passed structurally and was found by reading the output aloud.** Same
  lesson as the knowledge and word-problem subtests above. `node <scratch>/sayit.mjs <SUBTEST>`
  style dumping of `speechFor()` over real instances is the pass that catches them.
