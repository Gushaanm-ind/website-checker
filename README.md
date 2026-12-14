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

> New to the project? `Website_Accessibility_Checker/GUIDE.md` explains why it exists, who it is
> for, how the score works and the logic behind every check.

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
