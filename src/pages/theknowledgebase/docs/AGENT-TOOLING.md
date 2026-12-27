# TKB agent tooling (reference)

How to read Drive files, PDFs and photos on Trey's machines, and file-writing traps that have destroyed work here.
Moved word for word from `src/pages/theknowledgebase/CLAUDE.md` on 2026-12-23 to cut what loads on every request.

---

## 🔴 The Drive letter is `G:` OR `H:` — it depends which machine you are on. NEVER hardcode it.

Trey runs this on two machines and **the Google Drive mount gets a different letter on each**
(laptop vs PC). Both letters can exist *at the same time*: confirmed on the PC 2026-10-06, `G:\My
Drive\` and `H:\My Drive\` were both mounted — two different Google accounts, with `G:` nearly
empty and `H:` holding all the coursework.

**This has now been "fixed" in both directions and both fixes were wrong**, because each asserted
one letter as canonical:
- this file once said *"the drive letter is `H:`, not `G:` — `G:` is a different Google account
  and contains none of this material"*;
- `courses/PLAN.md` records the mirror image — *"Stale drive letter fixed: … said `H:\…`; the
  folder is on `G:`"*.

Both observations were true **on the machine the agent happened to be on**. Neither generalises.

**The rule: resolve it at runtime, never from a doc.** Probe for the drive whose `My Drive`
actually contains the folder you want, e.g. `SupplementalCourseDocs`:

```bash
for d in g h; do [ -d "/$d/My Drive/SupplementalCourseDocs" ] && echo "${d^^}:" ; done
```

Every `G:\My Drive\...` path written throughout these docs (AGENT-PROMPT.md, DATA-MODEL.md,
INGEST-HOWTO.md, PLAN.md, QUESTION-DOCTRINE.md, OATTS-TABLE-READING.md and below) is
**illustrative of the layout, not a literal location**. Do not go rewrite them to the other
letter — that is the loop this note exists to break.

### 📷 HEIC photos: `sharp` CANNOT decode them — use Windows' own codec (2026-10-06)

Trey photographs handouts on his iPhone, so source documents arrive as `.HEIC`. The obvious tool
fails in a misleading way: **`sharp` reads the HEIC container fine** (`metadata()` returns
`heif 3024x4032`, so it looks like it works) and then **throws on decode** —
`Support for this compression format has not been built in`. The prebuilt sharp binary has no
HEVC decoder. Reading the file off the Drive letter directly also emits `bad seek` noise; copy it
to local disk first.

**What works: Windows' own HEIF codec via WIC, from PowerShell.** No install needed.

```powershell
Add-Type -AssemblyName PresentationCore
$s = [System.IO.File]::OpenRead($src)
$d = [System.Windows.Media.Imaging.BitmapDecoder]::Create($s,
      [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,
      [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
$e = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
$e.Frames.Add($d.Frames[0]); $o = [System.IO.File]::Create($dst); $e.Save($o); $o.Close()
```

Then sharp handles the PNG normally — crop into overlapping bands at ~1700px wide and Read those;
a whole 3024x4032 page downscaled to fit loses small print. Same technique as the PDF recipe below.

🔴 **`convert` is on PATH on Windows and it is NOT ImageMagick.** It resolves to
`C:\Windows\system32\convert.exe`, the **FAT→NTFS filesystem converter**. Never invoke it for an
image. `magick`, `ffmpeg` and `heif-convert` are all absent on Trey's machine.

### ⭐ PDF pages DO render — you can look at the figures yourself (2026-08-20)

The old line here said images "never extract" and to ask Trey for screenshots. **That is no
longer true and it cost two phases of guessing.** `pdftoppm`/poppler is still missing, so the
**Read tool cannot open a PDF** — but `pdf-parse` v2 renders pages itself, and `sharp` (already
installed) crops them:

```js
const p = new PDFParse({ data: new Uint8Array(fs.readFileSync(pdf)) });
const r = await p.getScreenshot({ first: 24, last: 24, scale: 5 });   // scale 5 => ~4000px wide
fs.writeFileSync(out, Buffer.from(String(r.pages[0].dataUrl).split(',').pop(), 'base64'));
// then: sharp(out).extract({ left, top, width, height }).resize({ width: 900 }).toFile(crop)
```

Then **Read the PNG** — it displays. Render the page at `scale: 5` and crop to the figure;
reading a whole page downscaled loses the detail that matters. This is how the official Block
Counting pile was finally read. Use it before asking Trey for a screenshot of anything.

`PDFParse` also exposes `getImage`, `resolveEmbeddedImage`, `getTable` and `getPathGeometry`.

## 🔴 Shell and editing on Windows (Trey adopted 2026-12-23)
- Use the Edit/Write tools for file changes. Never use heredocs or sed for edits (the regex trap below is one reason).
- For git commits, write the message to a temp file and run `git commit -F msgfile`, because PowerShell mangles inline messages.
- Don't echo bash/PowerShell commands into chat. Just report results.
- Before overwriting scraped or extracted data (e.g., mapgenie extracts), check that the new result is non-empty. If it's
  empty, abort instead of writing it.

## 🔴 NEVER write a regex through a shell heredoc

`\b` written through a bash heredoc becomes a literal **0x08 backspace byte**. This has now bitten
this project **four times**, and in Phase 5 it silently disabled a validation guard for an entire
phase — the regex compiled to `/<BS>[A-Z]{2,}<BS>/` and matched nothing while reporting clean.

- Use the **Write or Edit tool** for any file containing a backslash escape.
- Scan before declaring a phase done:
  `LC_ALL=C grep -rn $'[\001-\010\013\014\016-\037]' src/pages/theknowledgebase/afoqt/`
- **Test a new guard against input that should FAIL it.** A guard that has never rejected anything
  is indistinguishable from a dead one.

## 🔴 NEVER truncate a doc to write it, and keep doc scripts re-runnable

`PLAN.md` was reduced to **zero bytes twice** in Phase 7, and it is untracked, so git had
nothing to restore. Both times the cause was the same: a script did `io.open(PLAN, 'w')` and
*then* hit a `UnicodeEncodeError`. Opening for write truncates immediately, so the exception
destroyed the file before writing a byte.

- **Encode first, replace last.** Build the whole string, `.encode('utf-8')` it, write a temp
  file, then `os.replace()`. Never open the target until the new content exists.
- **Never write an emoji as an escape.** `🔴` in a Python literal is a lone surrogate
  pair and UTF-8 cannot encode it. Write the character, or use `\U0001F534`. Better: keep prose
  in a `.md` file written with the Write tool and have the script only splice it.
- **A doc script that edits two files is not re-runnable.** Replaying the recovery re-applied
  the `CLAUDE.md` half and duplicated three whole sections here. Split per file, or make the
  edit idempotent.
- **Recovery exists but is not a plan.** A full `Read` of a file survives in the session
  transcript at `~/.claude/projects/<project>/<session>.jsonl`, and the tool calls that wrote
  each section survive too. That is what rebuilt PLAN.md. `docs/afoqt/` is still untracked —
  committing it is the actual fix.

## Tooling already available (do not re-install or re-derive)

`pdf-parse` v2 (ESM, `new PDFParse({data})` → `.getText({first,last})`) · `jszip` (epub is
a zip) · `react-markdown` + `remark-gfm` · `vitest` · `playwright` · `firebase`.

Existing engine code worth reusing rather than rewriting: `engine/rng.js`
(`mulberry32`, `shuffle`, `weightedSampleWithoutReplacement`), `engine/selection.js`
(`largestRemainderAllocate`), `engine/queue.js` (`reinsertRetry`), `engine/cycle.js`
(active/rest cycler), `engine/dedup.js` (currently dead — wire it up for import dedup).

⚠ `engine/*.selftest.mjs` are plain `node:assert` scripts **not run by `npm test`**. Wire
them into vitest.
