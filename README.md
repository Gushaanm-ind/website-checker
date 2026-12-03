# Website Accessibility Checker (RBU-HK-24)
**Rayat Bahra University × Sunstone Hackathon — Open Innovation Track**

---

## 1. Why Was This Project Made? (In Simple Words)

Imagine trying to use a website when you cannot see the screen, or when your hands cannot use a mouse, or when light-gray text is placed on a white background in bright sunlight.

Millions of people with disabilities face these barriers every single day:
- **Blind or low-vision users** rely on **Screen Readers** (software that reads a webpage out loud). When a developer forgets to write an `alt` description on an image, the screen reader just reads out `"IMG_9482_final.jpg"` or skips it completely.
- **People with low vision or color blindness** cannot read faint, low-contrast text (like light gray text on a pale background).
- **Keyboard and assistive-tech users** cannot fill out forms when `<input>` boxes don't have properly linked `<label>` tags telling them whether a box is for "Email", "Phone Number", or "Password".
- **Screen reader navigation** depends on headings (`<h1>`, `<h2>`, `<h3>`) acting like a book's Table of Contents. When developers pick headings just for font size (jumping from `<h1>` straight to `<h4>`, or forgetting `<h1>`), the page outline breaks.

**The Core Problem:** Most student and junior web developers do not exclude people on purpose—they simply don't notice these invisible bugs while building a site, and only find out after users complain.

**Our Solution:** The **Website Accessibility Checker** makes checking accessibility as quick and easy as running a spell-checker. You paste or upload your HTML, click **Run Accessibility Scan**, and immediately see what is broken, **why** it matters to real humans, your **0–100 Accessibility Score**, and the **exact corrected HTML code** you can apply in one click.

---

## 2. Who Uses It & For Whom Is It Useful?

### A. Who Uses This Tool Directly?
1. **College Students & Beginner Web Developers:** Learning semantic HTML and accessibility while building projects, portfolios, and hackathon apps.
2. **Frontend Developers & Web Designers:** Doing a fast quality check on templates, forms, and color palettes before deploying code.
3. **QA Testers & Project Evaluators:** Auditing web pages quickly without needing deep knowledge of complex 300-page WCAG legal documents.
4. **Educators & Coding Mentors:** Teaching students the difference between inaccessible markup and clean, accessible HTML using the built-in **Before & After Demo**.

### B. Who Benefits From the Result? (The Real Impact)
1. **Blind and Visually Impaired Users** who use screen readers like NVDA, JAWS, or VoiceOver.
2. **People with Low Vision, Color Blindness, or Aging Eyes** who struggle with poor text-to-background contrast.
3. **People with Motor Disabilities** who navigate forms using a keyboard (`Tab` key), voice control, or switch devices.
4. **Users in Everyday Temporary Situations** (e.g., reading a phone screen in bright outdoor glare, or navigating with one hand).
5. **Website Owners & Organizations** who reach a wider audience and comply with international web standards (WCAG 2.1 AA and India's GIGW / RPwD Act guidelines).

---

## 3. Why Is This Tool Useful? (5 Key Benefits)

1. **No Jargon — Beginner-Friendly Explanations:** Instead of dumping cryptic error codes, every issue explains *why* it hurts real users and references the exact WCAG 2.1 rule in simple English.
2. **Real Technical Detection (Not Simple Text Matching):**
   - Parses the full HTML DOM tree and renders a sandboxed preview.
   - Computes real WCAG 2.1 relative luminance and contrast ratios (e.g., `2.14:1` vs required `4.5:1`).
   - Distinguishes missing `alt` attributes from intentional decorative images (`alt=""`).
   - Checks all 4 label association methods (`<label for="...">`, wrapping `<label>`, `aria-label`, `aria-labelledby`).
   - Maps the entire heading hierarchy (`<h1>`–`<h6>`) to spot missing `<h1>`, multiple `<h1>`, or skipped levels.
3. **Copy-Paste & One-Click Code Fixes:** Every single finding shows the **Original HTML Snippet** right next to a **Corrected HTML Example**, plus an **"Apply Fix to Editor"** button.
4. **Transparent 0–100 Score & Priority List:** Ranks violations from **Critical → Serious → Moderate → Minor** so developers always know what to fix first, and shows the exact mathematical formula used.
5. **Interactive Before-and-After Demonstration:** Proves measurable improvement live on screen by scanning a flawed sample page (`sample_before.html`, scoring low) and then scanning the remediated version (`sample_after.html`, rising to `100/100`).

---

## 4. How to Use the Application (Step-by-Step)

### Step 1: Load Your HTML (Challenge Item #1)
- Open the **Scanner & Editor** tab.
- **Option A:** Paste any HTML code directly into the editor.
- **Option B:** Click **Upload HTML File** to upload a `.html` or `.htm` file from your computer (validated for file type and 2 MB size limit).
- **Option C:** Click **Load Flawed Sample** to load our built-in test page packed with realistic accessibility bugs.
- You can inspect the rendered webpage safely inside the **Live Sandboxed Preview** pane.

### Step 2: Run the Accessibility Checks (Challenge Item #2)
- Click **Run Accessibility Scan**.
- The engine inspects the DOM and computed styles across the 4 mandatory RBU-HK-24 categories:
  1. **Images & Alt Text** (WCAG 1.1.1)
  2. **Color Contrast** (WCAG 1.4.3)
  3. **Form Labels** (WCAG 1.3.1 / 3.3.2)
  4. **Heading Structure** (WCAG 1.3.1 / 2.4.6)

### Step 3: Check Your Score & Priority Breakdown (Challenge Item #4)
- View your **0–100 Accessibility Score**, **Total Issues**, **Passed Checks**, severity breakdown (**Critical, Serious, Moderate, Minor**), and category pass rates.
- Read the transparent **Scoring Formula** card to see the exact point deductions.

### Step 4: Review Explanations & Apply Fixes (Challenge Item #3)
- Scroll to **Detailed Issues** (or filter by category / severity).
- Click any issue to expand its full diagnostic report:
  - Element tag & CSS selector location
  - Why it is an accessibility barrier
  - Original HTML vs. Suggested Corrected HTML
  - Click **Apply Fix to Editor & Re-Scan** to automatically patch the HTML and watch your score rise!

### Step 5: Present the Before-and-After Demo (Challenge Item #5)
- Switch to the **Before & After Demo** tab.
- Click **1. Scan Original Flawed Page** to see the initial score and all violations.
- Click **2. Apply Fixes & Re-Scan Corrected Page** to run a fresh scan on the fixed HTML and watch the score jump to **100/100** with a complete diff of resolved issues.

---

## 5. How to Publish This Project as a Private Repository on GitHub

Follow these simple steps to upload your project as a **Private Repo** on GitHub so only you (and anyone you invite, like hackathon judges or teammates) can see it.

### Method A: Using the Terminal / Command Line (Recommended)

1. **Create a New Private Repository on GitHub:**
   - Go to [https://github.com/new](https://github.com/new) and log in.
   - **Repository name:** `website-accessibility-checker-rbu-hk-24`
   - **Description:** `Website Accessibility Checker built for Rayat Bahra University x Sunstone Hackathon (RBU-HK-24)`
   - **Visibility:** Select **Private** (lock icon).
   - Leave *"Add a README file"* **unchecked** (since this project already has a complete `README.md`).
   - Click **Create repository**.

2. **Push Your Project Folder from Terminal:**
   Open your terminal (Mac/Linux) or Git Bash / PowerShell (Windows) inside the project folder and run:

   ```bash
   # 1. Initialize Git in your project folder (if not already initialized)
   git init

   # 2. Stage all project files (node_modules and .env are automatically ignored by .gitignore)
   git add .

   # 3. Create your first commit
   git commit -m "Initial commit: Website Accessibility Checker (RBU-HK-24)"

   # 4. Set the main branch name
   git branch -M main

   # 5. Link your local folder to your private GitHub repository
   # (Replace YOUR_GITHUB_USERNAME with your actual GitHub username)
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/website-accessibility-checker-rbu-hk-24.git

   # 6. Push your code to GitHub
   git push -u origin main
   ```

### Method B: Using GitHub Web Interface (No Terminal Needed)

1. Go to [https://github.com/new](https://github.com/new).
2. Enter Repository name `website-accessibility-checker-rbu-hk-24`.
3. Choose **Private** and click **Create repository**.
4. On the next page, click the link **"uploading an existing file"**.
5. Drag and drop your project files (excluding `node_modules` or `venv`) into the browser window.
6. Type `"Initial commit: RBU-HK-24 Website Accessibility Checker"` in the commit box and click **Commit changes**.

### How to Give Hackathon Judges or Mentors Access to Your Private Repo:
1. Open your repository on GitHub.
2. Click **Settings** (top tab) → **Collaborators** (left sidebar).
3. Click **Add people** and enter your mentor's or judge's GitHub username or email address.

---

## 6. Running Locally (Web App + Standalone Python Flask Backend)

### Option 1: Run the Full-Stack Interactive Web App (Node / Vite)
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### Option 2: Run the Standalone Python + Flask Version
You can export the complete Python Flask project from the **Python Flask Code & Export** tab in the app (or from the `python_flask_app/` structure):
```bash
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Open `http://127.0.0.1:5000` in your browser.

---

## 7. Honest Technical Scope & Limitations (Great for Viva / Q&A)

- **Automated vs. Manual Testing:** Automated tools (including industry leaders like axe-core and Lighthouse) can catch roughly **40% to 57% of WCAG issues** automatically. A score of `100/100` in our checker means the page passed all automated static and computed-style checks—it does **not** replace human testing with a real screen reader or keyboard navigation review.
- **Image Meaning Context:** An algorithm can verify whether an `alt` attribute exists or looks like a suspicious file name (`IMG_1234.jpg`), but a human must verify whether `"Students collaborating in robotics lab"` accurately describes the photo's real visual content.
- **Dynamic Background Images / Gradients:** Contrast calculation is 100% accurate on solid computed foreground and background colors. When text sits over a multi-color photograph or CSS gradient without a fallback `background-color`, automated contrast engines report the limitation clearly rather than guessing.
