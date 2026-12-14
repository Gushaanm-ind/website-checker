# Website Accessibility Checker

College project for **RBU-HK-24 (Open Innovation)**, Rayat Bahra University x Sunstone.
It finds the accessibility barriers in a web page, explains each one in plain English, gives a
0–100 score and writes a corrected copy of the page.

This repository holds two apps that work side by side:

| Part | What it is | Folder |
|---|---|---|
| **Python checker** | The full tool: Flask, Playwright and axe-core. Scans pasted HTML, an uploaded file or a live URL, measures real colour contrast, finds layout problems at 320 px and 200% zoom, prices every fix, and lets you download the corrected page. | `Website_Accessibility_Checker/` |
| **TypeScript web app** | A React + Vite interface with the same checks on the client side, plus a guide tab and an export of the Python source. | `src/`, `index.html`, `package.json` |

The Python checker is the newest and the most complete version. The TypeScript app is kept as
the browser-only version of the same idea.

Built by **Gushaan Mittal**.

## What it checks

The four checks the brief asks for:

- images with no text alternative, or an `alt` that is only a file name;
- text whose real contrast is below WCAG AA (4.5:1, or 3:1 for large text);
- form fields with no label (`label`, `aria-label` or `aria-labelledby`);
- headings that are broken (no `h1`, several `h1`s, skipped levels).

On top of that it checks document semantics (`lang`, `title`, duplicate ids, nameless links and
buttons, frames without titles, tables without `<th>`, `tabindex`, click-only `div`s), and it renders
the page at 320 px and at 200% zoom to find content that overflows or is clipped.

axe-core runs as extra evidence. Its findings are merged into the matching built-in rule, so the
same problem is never counted twice.

Every report shows the exact element, why the problem matters, the corrected code, the checks that
passed, the rules that did not apply and what the scan cannot see.

## Run the Python checker

```bash
cd Website_Accessibility_Checker

python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
playwright install chromium        # one-time, ~140 MB, enables real computed styles
mkdir -p static/vendor             # axe-core is not committed (repo size)
curl -fsSL -o static/vendor/axe.min.js \
  https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js

python app.py
```

Open <http://127.0.0.1:5050>. The port is configurable:
`python app.py --port 8000`, or set `ACCESSCHECK_PORT`. Port 5000 is avoided because macOS
AirPlay Receiver answers `403 Forbidden` there.

Chromium is optional: without it the checker falls back to static CSS resolution for colour
contrast and says so in the report instead of inventing ratios.

The two test scripts run without pytest:

```bash
.venv/bin/python tests/test_points.py          # every printed "+N points" checked by a real re-scan
.venv/bin/python tests/test_download_fix.py    # the fixed-file download, end to end
```

## Run the TypeScript web app

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. To make a production build:

```bash
npm run build
```

The build needs Node 20 or newer.

## How the score works

```
rule score      = 100 × (applicable − flagged) / applicable
category score  = average of the rule scores in that category
overall score   = weighted average of the categories
```

Weights: **images 25, contrast 25, forms 20, headings 15, document semantics 15**.

The lower number is the count of *applicable* elements, not the count of problems. A page with 40
images and 1 missing `alt` is in better shape than a page with 3 images and 3 missing, and the score
says so. A rule with nothing to test is left out and listed as "not applicable".

Grade bands: **90+ Good**, **75–89 Needs work**, **50–74 Poor**, **below 50 Critical**. The score
is measured, so the same HTML always gives the same number. Nothing is hardcoded: the demo page
scores **64** before the fixes and **100** after them because the engine scans both files.

Priority order is a separate list: severity first, then the number of affected elements. Each row in
"Fix these first" also prints the points that fix is worth. The app gets that number by applying the
fix, scanning the result again and scoring it with the same formula.

The layout checks are advisories. They appear in the findings and the priority list, but they do not
change the score, because the result would depend on the width the page was rendered at.

## Older copies of this project

`accesscheck` and `website-accessibility-checker` are older copies of this work. Everything in
them is now in this repository. They are being retired, so use this repository only.

## Honest limits

- Automated checks find only part of the barriers real users meet. A 100 is not a WCAG
  certificate. Keyboard-only and screen reader testing are still needed.
- axe-core is extra evidence: its findings are merged into the matching built-in rule and never
  duplicate a rule that already fired.
- Auto-fixes are mechanical. Generated alt text, labels and colours pass the rule, but a human
  must read the wording before publishing.
- A URL scan reads the HTML the server sends. A page built by client-side JavaScript may look
  empty to the checker.
- Reports live in memory (the last 20 scans), so a restart clears them.
- The layout checks (reflow at 320 px, 200% zoom) are advisories. They are listed and
  prioritised, but they do not change the score.
- A score of 100 means "no automated finding". The `/coverage` page lists all 55 WCAG 2.2 level A and
  AA criteria with a status: 4 automated, 10 partial and 41 manual only.
- Worth 10 minutes on any page: use it with the mouse unplugged, tab through it, zoom to 200% and
  listen to the first 30 seconds with a screen reader. Automated checks do not cover these.
