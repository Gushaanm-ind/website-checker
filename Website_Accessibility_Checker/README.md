# AccessCheck - Website Accessibility Checker

College project for **RBU-HK-24 (Open Innovation)**, Rayat Bahra University x Sunstone.
Paste HTML, upload a file **or scan a live URL**, run WCAG 2.2 automated checks, read an
explained and prioritised report, and watch the score rise on a fixed sample page.
Every finding comes with a suggested fix, and the fix can be applied in one click: the app
writes a corrected copy of your HTML, scans it again and lets you download (or copy) the file.
The rendered page is also re-checked at a 320 px phone width and at 200% zoom, so content that
overflows or is clipped on a small screen is reported too.
Long reports can be filtered by severity, and every scan reports how long it took.

Built by **Gushaan Mittal**.

> This folder is the Flask part of the repository. The repository also holds a
> TypeScript page in the top folder. The run steps for both parts are in the
> repository root `README.md`.

> New to the project? Read **[GUIDE.md](GUIDE.md)** - why it exists, who it is for, how to use it,
> how the score works, the logic behind every check, and the design decisions.

## Run it

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium        # one-time, ~140 MB, enables real computed styles
mkdir -p static/vendor             # bundled axe-core is not committed (repo size)
curl -fsSL -o static/vendor/axe.min.js \
  https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js
python app.py
```

Open <http://127.0.0.1:5050>.

The port is configurable and the default avoids a macOS trap: AirPlay Receiver listens on
port 5000 and answers `403 Forbidden`, which looks like the app is broken.

```bash
python app.py --port 8000        # or: ACCESSCHECK_PORT=8000 python app.py
```

Precedence: `--port`, then `ACCESSCHECK_PORT`, then `PORT`, then `5050`.

Chromium is optional: without it the checker falls back to static CSS resolution for
colour contrast and says so in the report instead of inventing ratios.

## The five challenge items

| # | Requirement | Where it lives |
|---|---|---|
| 1 | Load a page: pasted HTML, uploaded file or a URL | `app.py` (`/scan`, `.html`/`.htm` only, 512 KB cap, clear flash errors), `checker/urlfetch.py` (http/https only, SSRF guard, 2 MB cap), `templates/index.html` URL + editor + upload tabs, sandboxed preview |
| 2 | Run checks: alt text, contrast, labels, headings | `scanner.py` (BeautifulSoup), `contrast.py` (Playwright computed styles, static fallback), `layout.py` (320 px and 640 px re-renders), extra axe-core pass |
| 3 | Explain fixes | `suggestions.py`: severity, WCAG criterion, why it matters, how to fix, corrected code; `checker/fixer.py` applies them and returns a downloadable corrected file |
| 4 | Score and prioritise | `scoring.py`: per-rule pass rate, weighted categories, severity-ordered priority list, formula shown on the report, severity filters and expand-all on long reports |
| 5 | Demonstrate improvement | `demo.py` + `samples/sample_before.html` / `sample_after.html`, scanned fresh on every visit |

Beyond the brief, `/coverage` prints what a score cannot say: all 55 WCAG 2.2 level A and AA
criteria, each marked automated (4), partial (10) or manual only (41), with the manual test that
covers it. The data lives in `checker/coverage.py` and the report links to it from the score card
and from its limits section.

## Structure

Start with `app.py` for the routes, then `checker/accessibility.py` to see how one scan is
assembled. Everything under `checker/` runs without Flask (`from checker import analyze`).

```
app.py                  Flask app: routes, upload validation, in-memory report store (last 20)
requirements.txt        Flask, beautifulsoup4, playwright

checker/                the accessibility engine - importable on its own
  accessibility.py      entry point: page -> explained, scored, prioritised issues
  scanner.py            HTML parsing and the built-in checks (images, headings, forms, semantics)
  contrast.py           colour contrast in headless Chromium, static CSS fallback, shared browser
  layout.py             320 px reflow and 200% zoom overflow/clipping checks (advisory)
  suggestions.py        rule catalogue: severity, WCAG criterion, why it matters, how to fix
  scoring.py            score, category weights, priority order, points per fix
  fixer.py              automatic corrections behind "apply fixes" and the download
  urlfetch.py           validated HTTP(S) download for the URL scanner (SSRF guard, 2 MB cap)
  coverage.py           WCAG 2.2 A/AA coverage map: automated, partial or manual only
  demo.py               before/after scans of the bundled sample pages

templates/              Jinja pages: base, index (scanner), results (report), demo, coverage
static/css/style.css    theme and layout, no framework
static/js/script.js     tabs, previews, sample loader, file validation, findings filter,
                        copy-fixed-HTML, scan progress overlay
static/vendor/          axe-core 4.10.2 - fetched once with the curl command above, not committed

samples/                the demo pair: sample_before.html (64/100), sample_after.html (100/100)
tests/                  plain scripts, no pytest needed:
  test_points.py          every printed +N checked against a real re-scan
                          .venv/bin/python tests/test_points.py
  test_download_fix.py    the fixed-file download, end to end (starts its own server)
                          .venv/bin/python tests/test_download_fix.py

README.md               this file: setup, challenge items, score formula, limits, demo script
GUIDE.md                the long version: why it exists, who it is for, the logic of every check
```

Not source - safe to ignore, and safe to delete (all of it is in `.gitignore`):

| Path | What it is |
|---|---|
| `.venv/` | the virtual environment created by the setup above |
| `__pycache__/` | Python bytecode, rewritten on import |
| `.DS_Store` | macOS folder metadata |
| `accesscheck-fixed*.html` | files the download button saved while you were testing |
| `.freebuff/`, `.cloud-attachments/` | workspace metadata from the editor, not project code |

## Using the engine without Flask

```python
from checker import analyze
report = analyze(open("page.html", encoding="utf-8").read())
print(report["score"], [issue["title"] for issue in report["issues"]])
```

## How the score is computed

```
rule score     = 100 * (applicable - flagged) / applicable
category score = average of its rule scores
overall        = weighted average (images 25, contrast 25, forms 20, headings 15, semantics 15)
```

Rules with nothing to test are excluded and listed as "not applicable", so an empty
page cannot collect free points.

Each row in the priority list also shows what that fix is worth in points: `scoring.py` scores
the page again with the one rule passing and prints the difference, so "+6 points" is the same
formula, not an estimate. A rule worth +0 does not move the rounded total on its own and says so
with an asterisk. A fix is priced for every rule it repairs in one pass (the form-label fix clears
three label rules, so all three rows quote the same gain), and the same +N appears beside each
checkbox in the "Suggestion fixes and download" checklist and on every Findings row. Priorities are ordered by severity (critical,
serious, moderate, minor), then by how many elements are affected.

## Honest limits

- Automated checks find only part of the barriers real users meet; a 100 is not a WCAG
  certificate. Keyboard-only and screen reader testing are still required.
- Contrast is measured in headless Chromium at a 1280x900 viewport; hover, focus and
  media-query states are not sampled. Without Chromium the ratios come from inline
  styles and flat `<style>` rules, and the report says so.
- axe-core is used only as extra evidence: its findings are merged into the matching
  built-in rule and never duplicate a rule that already fired.
- Auto-fixes are mechanical: generated alt text, labels, link text and colours satisfy the
rule, but the wording still needs a human read before publishing. The report labels those
fixes "check the generated text".
- URL scans fetch the HTML the server sends. Client-side rendered pages may look empty to
the checker, and only `http`/`https` HTML pages are accepted (link-local and cloud-metadata
addresses are refused). Loopback and LAN addresses are allowed on purpose so you can scan
your own dev server - which also means do not expose this app to the public internet.
- Reports live in memory (last 20 scans) - a deliberate choice, per the brief that
  SQLite is optional.
- The layout checks (reflow at 320 px, 200% zoom at 640 px) are **advisories**: they are
  listed and prioritised, but they do not change the score, because the result depends on
  the width the page is rendered at. External images cannot load inside the scan browser,
  so a missing image is measured at its width attribute unless CSS clamps it.
- `/coverage` is the auditable version of this list: 55 criteria, 4 automated, 10 partial and
  41 manual only. If a criterion is not in the automated count, the score cannot cover it.

## Demo script (5 minutes)

1. `/demo` - show the before score (64/100) and the categories with findings.
2. Open the before page, point at the grey text, unlabelled fields and missing alt text.
3. Open the after page - same content, fixed.
4. Back on `/demo`: +36 points, list of resolved issues.
5. Paste either sample into the scanner to reproduce both scores live.
