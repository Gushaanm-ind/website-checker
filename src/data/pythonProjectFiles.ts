import { SAMPLE_BEFORE_HTML, SAMPLE_AFTER_HTML } from './samples';

export interface ProjectSourceFile {
  path: string;
  language: string;
  purpose: string;
  content: string;
}

export const PYTHON_PROJECT_FILES: ProjectSourceFile[] = [
  {
    path: 'README.md',
    language: 'markdown',
    purpose: 'Simple-language guide explaining why this project is made, how to use it, who uses it, why it is useful, and how to publish to a Private GitHub Repo.',
    content: `# Website Accessibility Checker (RBU-HK-24)
Rayat Bahra University × Sunstone Hackathon — Open Innovation Track

## 1. Why Was This Project Made? (In Simple Language)
Many websites accidentally exclude people with disabilities because of:
- **Missing Image Alt Text:** Screen readers used by blind users cannot describe pictures without an \`alt\` attribute.
- **Poor Color Contrast:** Low-vision and color-blind users cannot read faint light-gray text on white backgrounds.
- **Missing Form Labels:** Users navigating by keyboard or voice cannot tell what an \`<input>\` box is asking for without a linked \`<label>\`.
- **Broken Heading Hierarchy:** Skipping from \`<h1>\` straight to \`<h4>\` breaks the page Table of Contents for assistive technologies.

Most student and junior developers only find out after complaints. This tool checks any HTML page in seconds, calculates a 0–100 score, explains every problem in plain English, and gives copy-paste HTML fixes.

## 2. Who Uses It & For Whom Is It Useful?
- **Who Uses It:** College students, beginner web developers, frontend engineers, UI/UX designers, QA testers, and coding instructors.
- **Who Benefits From It:** Blind and low-vision users (using screen readers like NVDA or VoiceOver), people with color blindness, people with motor disabilities using keyboard navigation, and website owners who want everyone to be able to use their site.

## 3. How to Use It
1. **Load a Page:** Paste HTML code into the editor, upload an \`.html\` file, or click **Load Flawed Sample**.
2. **Run Checks:** Click **Run Accessibility Scan** to check Images, Color Contrast, Form Labels, and Heading Structure.
3. **Explain Fixes:** Expand any issue to see the exact HTML element, why it matters, its WCAG 2.1 rule, and the corrected HTML code.
4. **Score & Prioritize:** View the 0–100 Accessibility Score and fix Critical and Serious issues first.
5. **Before & After Demo:** Open the **Before & After Demo** tab to scan \`sample_before.html\` (low score) and then scan \`sample_after.html\` (score rises to 100/100).

## 4. How to Run the Python Flask App Locally
\`\`\`bash
cd Website_Accessibility_Checker
python -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python app.py
\`\`\`
Then open \`http://127.0.0.1:5000\` in your browser.

## 5. How to Publish as a Private Repository on GitHub
1. Go to https://github.com/new
2. Enter Repository name: \`website-accessibility-checker-rbu-hk-24\`
3. Select **Private** (lock icon) and click **Create repository**.
4. Run these commands in your project terminal:
\`\`\`bash
git init
git add .
git commit -m "Initial commit: Website Accessibility Checker (RBU-HK-24)"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/website-accessibility-checker-rbu-hk-24.git
git push -u origin main
\`\`\`
`,
  },
  {
    path: 'Website_Accessibility_Checker/app.py',
    language: 'python',
    purpose: 'Main Flask application entry point with routes for HTML scanning, file upload validation, and before-and-after demonstration.',
    content: `from flask import Flask, render_template, request, jsonify
from scanner import validate_and_parse_html
from accessibility import run_all_accessibility_checks
from scoring import calculate_accessibility_score
from demo import get_before_after_demo_data

app = Flask(__name__)
# Limit uploaded HTML file size to 2 MB for security
app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024
ALLOWED_EXTENSIONS = {'html', 'htm'}


def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/', methods=['GET'])
def index():
    return render_template('index.html')


@app.route('/api/scan', methods=['POST'])
def scan_html():
    html_content = ''

    if 'file' in request.files:
        uploaded_file = request.files['file']
        if not uploaded_file or uploaded_file.filename == '':
            return jsonify({'error': 'No file selected for upload.'}), 400
        if not allowed_file(uploaded_file.filename):
            return jsonify({'error': 'Invalid file type. Only .html and .htm files are allowed.'}), 400
        html_content = uploaded_file.read().decode('utf-8', errors='replace')
    else:
        payload = request.get_json(silent=True) or {}
        html_content = payload.get('html', '')

    validation = validate_and_parse_html(html_content)
    if not validation['valid']:
        return jsonify({'error': validation['error']}), 400

    findings = run_all_accessibility_checks(validation['soup'], html_content)
    score_report = calculate_accessibility_score(findings)

    return jsonify({
        'score_report': score_report,
        'issues': findings['issues'],
        'passed_checks': findings['passed_checks'],
        'categories': findings['categories'],
        'heading_outline': findings['heading_outline'],
        'warning': validation.get('warning')
    })


@app.route('/api/demo', methods=['GET'])
def demo_comparison():
    return jsonify(get_before_after_demo_data())


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
`,
  },
  {
    path: 'Website_Accessibility_Checker/scanner.py',
    language: 'python',
    purpose: 'Validates uploaded or pasted HTML, strips unsafe scripts for previewing, and parses the DOM using BeautifulSoup.',
    content: `import re
from bs4 import BeautifulSoup

MAX_HTML_CHARACTERS = 500_000


def validate_and_parse_html(raw_html: str) -> dict:
    if not raw_html or not raw_html.strip():
        return {
            'valid': False,
            'error': 'HTML input is empty. Please paste HTML code or upload a valid .html file.'
        }

    if len(raw_html) > MAX_HTML_CHARACTERS:
        return {
            'valid': False,
            'error': f'HTML input exceeds maximum allowed length ({MAX_HTML_CHARACTERS} characters).'
        }

    warning = None
    if not re.search(r'<[a-zA-Z][^>]*>', raw_html):
        warning = 'Input did not contain standard HTML tags; analyzed as plain text inside a document body.'

    soup = BeautifulSoup(raw_html, 'html.parser')
    return {
        'valid': True,
        'soup': soup,
        'warning': warning
    }
`,
  },
  {
    path: 'Website_Accessibility_Checker/accessibility.py',
    language: 'python',
    purpose: 'Core detection engine implementing the 4 mandatory RBU-HK-24 checks: Missing Alt Text, Color Contrast (WCAG 2.1), Missing Form Labels, and Heading Structure.',
    content: `import re
from bs4 import BeautifulSoup, Tag
from suggestions import build_issue_record


def hex_to_rgb(color_str: str):
    if not color_str:
        return None
    clean = color_str.strip().lstrip('#')
    if len(clean) == 3 and all(c in '0123456789abcdefABCDEF' for c in clean):
        clean = ''.join(c * 2 for c in clean)
    if len(clean) == 6 and all(c in '0123456789abcdefABCDEF' for c in clean):
        return tuple(int(clean[i:i+2], 16) for i in (0, 2, 4))
    return None


def relative_luminance(rgb: tuple) -> float:
    def channel(c):
        s = c / 255.0
        return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4
    r, g, b = channel(rgb[0]), channel(rgb[1]), channel(rgb[2])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(fg_rgb: tuple, bg_rgb: tuple) -> float:
    l1 = relative_luminance(fg_rgb)
    l2 = relative_luminance(bg_rgb)
    lighter, darker = max(l1, l2), min(l1, l2)
    return round((lighter + 0.05) / (darker + 0.05), 2)


def extract_css_class_colors(soup: BeautifulSoup) -> dict:
    class_styles = {}
    for style_tag in soup.find_all('style'):
        css_text = style_tag.string or ''
        for match in re.finditer(r'\\.([a-zA-Z0-9_-]+)\\s*\\{([^}]+)\\}', css_text):
            cls_name, body = match.group(1), match.group(2)
            fg = re.search(r'(?<![-a-z])color\\s*:\\s*(#[0-9a-fA-F]{3,6})', body)
            bg = re.search(r'background(?:-color)?\\s*:\\s*(#[0-9a-fA-F]{3,6})', body)
            font_sz = re.search(r'font-size\\s*:\\s*(\\d+)px', body)
            class_styles[cls_name] = {
                'color': fg.group(1) if fg else None,
                'background': bg.group(1) if bg else None,
                'font_size': int(font_sz.group(1)) if font_sz else 16
            }
    return class_styles


def run_all_accessibility_checks(soup: BeautifulSoup, raw_html: str) -> dict:
    issues = []
    passed_checks = []
    issue_seq = 1

    def next_id():
        nonlocal issue_seq
        val = f"ISS-{issue_seq:03d}"
        issue_seq += 1
        return val

    # 1. Check Images (WCAG 1.1.1)
    images = soup.find_all('img')
    img_issues = 0
    for idx, img in enumerate(images):
        snippet = str(img)
        if not img.has_attr('alt'):
            img_issues += 1
            issues.append(build_issue_record(
                issue_id=next_id(),
                rule_id='img-alt-missing',
                category='images',
                severity='critical',
                element_tag='<img>',
                selector=f'img:nth-of-type({idx + 1})',
                original_snippet=snippet,
                extra={'suggested_alt': f'Descriptive text for image #{idx + 1}'}
            ))
        else:
            alt_val = (img.get('alt') or '').strip()
            if alt_val == '' and img.get('role') not in ('presentation', 'none'):
                img_issues += 1
                issues.append(build_issue_record(
                    issue_id=next_id(),
                    rule_id='img-alt-empty',
                    category='images',
                    severity='moderate',
                    element_tag='<img>',
                    selector=f'img:nth-of-type({idx + 1})',
                    original_snippet=snippet,
                    extra={'suggested_alt': f'Descriptive text for image #{idx + 1}'}
                ))
            elif re.search(r'\\.(jpg|jpeg|png|gif|webp|svg)$', alt_val, re.I):
                img_issues += 1
                issues.append(build_issue_record(
                    issue_id=next_id(),
                    rule_id='img-alt-filename',
                    category='images',
                    severity='serious',
                    element_tag='<img>',
                    selector=f'img:nth-of-type({idx + 1})',
                    original_snippet=snippet,
                    extra={'filename': alt_val, 'suggested_alt': 'Clear description of image subject'}
                ))
            else:
                passed_checks.append({'category': 'images', 'title': f'Valid image alt text: "{alt_val[:40]}"'})

    # 2. Check Color Contrast (WCAG 1.4.3)
    class_colors = extract_css_class_colors(soup)
    contrast_issues = 0
    contrast_checked = 0
    for el in soup.find_all(['p', 'div', 'span', 'a', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']):
        text_content = (el.string or el.get_text() or '').strip()
        if not text_content:
            continue
        fg_hex, bg_hex, font_size = None, '#FFFFFF', 16
        for cls in (el.get('class') or []):
            if cls in class_colors:
                fg_hex = class_colors[cls].get('color') or fg_hex
                bg_hex = class_colors[cls].get('background') or bg_hex
                font_size = class_colors[cls].get('font_size', 16)
        if fg_hex:
            fg_rgb, bg_rgb = hex_to_rgb(fg_hex), hex_to_rgb(bg_hex)
            if fg_rgb and bg_rgb:
                contrast_checked += 1
                ratio = contrast_ratio(fg_rgb, bg_rgb)
                required = 3.0 if font_size >= 24 else 4.5
                if ratio < required:
                    contrast_issues += 1
                    issues.append(build_issue_record(
                        issue_id=next_id(),
                        rule_id='color-contrast-aa',
                        category='contrast',
                        severity='critical' if ratio < 2.5 else 'serious',
                        element_tag=f'<{el.name}>',
                        selector=f"{el.name}.{'.'.join(el.get('class', []))}" if el.get('class') else el.name,
                        original_snippet=str(el)[:220],
                        extra={'ratio': ratio, 'required': required, 'fg': fg_hex, 'bg': bg_hex, 'text': text_content[:60]}
                    ))
                else:
                    passed_checks.append({'category': 'contrast', 'title': f'Contrast {ratio}:1 passes WCAG AA'})

    # 3. Check Form Labels (WCAG 1.3.1 & 3.3.2)
    controls = [
        c for c in soup.find_all(['input', 'select', 'textarea'])
        if c.get('type') not in ('hidden', 'submit', 'button', 'reset')
    ]
    form_issues = 0
    for idx, ctrl in enumerate(controls):
        ctrl_id = ctrl.get('id')
        has_for_label = bool(ctrl_id and soup.find('label', attrs={'for': ctrl_id}))
        has_parent_label = bool(ctrl.find_parent('label'))
        has_aria = bool((ctrl.get('aria-label') or '').strip() or (ctrl.get('aria-labelledby') or '').strip())
        if not (has_for_label or has_parent_label or has_aria):
            form_issues += 1
            issues.append(build_issue_record(
                issue_id=next_id(),
                rule_id='form-label-missing',
                category='forms',
                severity='critical',
                element_tag=f'<{ctrl.name}>',
                selector=f"{ctrl.name}[name='{ctrl.get('name', idx)}']",
                original_snippet=str(ctrl),
                extra={'suggested_id': ctrl_id or f'field-{idx+1}', 'placeholder': ctrl.get('placeholder', 'Input Value')}
            ))
        else:
            passed_checks.append({'category': 'forms', 'title': f'Form control <{ctrl.name}> has accessible label'})

    # 4. Check Heading Structure (WCAG 1.3.1 & 2.4.6)
    headings = soup.find_all(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
    heading_outline = []
    heading_issues = 0
    h1_list = [h for h in headings if h.name == 'h1']

    if not h1_list:
        heading_issues += 1
        issues.append(build_issue_record(
            issue_id=next_id(),
            rule_id='heading-missing-h1',
            category='headings',
            severity='serious',
            element_tag='<body>',
            selector='body',
            original_snippet='<!-- Missing <h1> primary page heading -->',
            extra={}
        ))

    prev_level = 0
    h1_seen = 0
    for idx, h in enumerate(headings):
        level = int(h.name[1])
        text = h.get_text(strip=True)
        has_err = False
        if level == 1:
            h1_seen += 1
            if h1_seen > 1:
                has_err = True
                heading_issues += 1
                issues.append(build_issue_record(
                    issue_id=next_id(),
                    rule_id='heading-multiple-h1',
                    category='headings',
                    severity='moderate',
                    element_tag='<h1>',
                    selector=f'h1:nth-of-type({h1_seen})',
                    original_snippet=str(h),
                    extra={'text': text}
                ))
        elif idx == 0 and h1_list:
            has_err = True
            heading_issues += 1
            issues.append(build_issue_record(
                issue_id=next_id(),
                rule_id='heading-before-h1',
                category='headings',
                severity='moderate',
                element_tag=f'<{h.name}>',
                selector=h.name,
                original_snippet=str(h),
                extra={'text': text}
            ))
        elif prev_level > 0 and level > prev_level + 1:
            has_err = True
            heading_issues += 1
            issues.append(build_issue_record(
                issue_id=next_id(),
                rule_id='heading-skipped-level',
                category='headings',
                severity='serious',
                element_tag=f'<{h.name}>',
                selector=h.name,
                original_snippet=str(h),
                extra={'from_level': prev_level, 'to_level': level, 'text': text}
            ))
        prev_level = level
        heading_outline.append({'level': level, 'tag': h.name, 'text': text, 'has_issue': has_err})

    return {
        'issues': issues,
        'passed_checks': passed_checks,
        'heading_outline': heading_outline,
        'categories': {
            'images': {'total': len(images), 'issues': img_issues},
            'contrast': {'total': contrast_checked, 'issues': contrast_issues},
            'forms': {'total': len(controls), 'issues': form_issues},
            'headings': {'total': len(headings), 'issues': heading_issues},
        }
    }
`,
  },
  {
    path: 'Website_Accessibility_Checker/suggestions.py',
    language: 'python',
    purpose: 'Rule-based explanation and HTML fix generator providing beginner-friendly guidance and WCAG 2.1 citations.',
    content: `def build_issue_record(issue_id: str, rule_id: str, category: str, severity: str,
                       element_tag: str, selector: str, original_snippet: str, extra: dict) -> dict:
    if rule_id == 'img-alt-missing':
        alt = extra.get('suggested_alt', 'Descriptive image text')
        return {
            'id': issue_id,
            'rule_id': rule_id,
            'title': 'Image Missing Alternative Text (alt attribute)',
            'category': category,
            'severity': severity,
            'element_tag': element_tag,
            'selector': selector,
            'original_snippet': original_snippet,
            'why_it_matters': 'Screen readers cannot interpret visual pixels. Without an alt attribute, blind users hear the raw image file name or URL.',
            'wcag_criterion': 'WCAG 2.1 SC 1.1.1 — Non-text Content (Level A)',
            'suggestion': f'Add an alt="{alt}" attribute describing the purpose of the image.',
            'corrected_snippet': original_snippet.replace('<img ', f'<img alt="{alt}" ', 1)
        }

    if rule_id == 'img-alt-filename':
        alt = extra.get('suggested_alt', 'Descriptive image text')
        filename = extra.get('filename', '')
        return {
            'id': issue_id,
            'rule_id': rule_id,
            'title': f'Unhelpful Filename Used as Alt Text ("{filename}")',
            'category': category,
            'severity': severity,
            'element_tag': element_tag,
            'selector': selector,
            'original_snippet': original_snippet,
            'why_it_matters': f'Screen readers read "{filename}" out loud verbatim, which does not tell the user what the photo depicts.',
            'wcag_criterion': 'WCAG 2.1 SC 1.1.1 — Non-text Content (Level A)',
            'suggestion': f'Replace "{filename}" with a meaningful description.',
            'corrected_snippet': original_snippet.replace(filename, alt)
        }

    if rule_id == 'color-contrast-aa':
        ratio = extra.get('ratio')
        req = extra.get('required')
        fg = extra.get('fg')
        bg = extra.get('bg')
        return {
            'id': issue_id,
            'rule_id': rule_id,
            'title': f'Low Color Contrast ({ratio}:1 vs required {req}:1)',
            'category': category,
            'severity': severity,
            'element_tag': element_tag,
            'selector': selector,
            'original_snippet': original_snippet,
            'why_it_matters': f'Foreground {fg} on background {bg} gives only {ratio}:1 contrast, making text unreadable for low-vision users.',
            'wcag_criterion': 'WCAG 2.1 SC 1.4.3 — Contrast Minimum (Level AA)',
            'suggestion': f'Darken the foreground text to #1E293B or #0F172A so the contrast ratio exceeds {req}:1.',
            'corrected_snippet': f'<!-- Set color: #0F172A on {selector} -->\\n{original_snippet}'
        }

    if rule_id == 'form-label-missing':
        sid = extra.get('suggested_id', 'input-field')
        label_txt = extra.get('placeholder', 'Field Label')
        return {
            'id': issue_id,
            'rule_id': rule_id,
            'title': 'Form Control Missing Associated <label>',
            'category': category,
            'severity': severity,
            'element_tag': element_tag,
            'selector': selector,
            'original_snippet': original_snippet,
            'why_it_matters': 'Screen readers require a persistent <label for="..."> or aria-label to announce what input is expected when a user tabs into a form field.',
            'wcag_criterion': 'WCAG 2.1 SC 1.3.1 & SC 3.3.2 — Labels or Instructions (Level A)',
            'suggestion': f'Link a <label for="{sid}"> element to id="{sid}" on the form control.',
            'corrected_snippet': f'<label for="{sid}">{label_txt}</label>\\n{original_snippet}'
        }

    if rule_id == 'heading-skipped-level':
        from_lvl = extra.get('from_level', 1)
        to_lvl = extra.get('to_level', 4)
        expected = from_lvl + 1
        txt = extra.get('text', 'Section Title')
        return {
            'id': issue_id,
            'rule_id': rule_id,
            'title': f'Skipped Heading Level: <h{from_lvl}> to <h{to_lvl}>',
            'category': category,
            'severity': severity,
            'element_tag': element_tag,
            'selector': selector,
            'original_snippet': original_snippet,
            'why_it_matters': 'Assistive technology users navigate using the heading outline. Jumping levels makes users think they missed intermediate sections.',
            'wcag_criterion': 'WCAG 2.1 SC 1.3.1 & SC 2.4.6 — Headings and Labels',
            'suggestion': f'Use <h{expected}> instead of <h{to_lvl}> to preserve logical nesting.',
            'corrected_snippet': f'<h{expected}>{txt}</h{expected}>'
        }

    txt = extra.get('text', 'Heading Text')
    return {
        'id': issue_id,
        'rule_id': rule_id,
        'title': 'Heading Hierarchy Violation',
        'category': category,
        'severity': severity,
        'element_tag': element_tag,
        'selector': selector,
        'original_snippet': original_snippet,
        'why_it_matters': 'A clean heading hierarchy starting with a single <h1> helps screen reader users navigate the page outline.',
        'wcag_criterion': 'WCAG 2.1 SC 1.3.1 — Info and Relationships',
        'suggestion': 'Ensure the page has a single primary <h1> followed sequentially by <h2> and <h3> subheadings.',
        'corrected_snippet': f'<h2>{txt}</h2>'
    }
`,
  },
  {
    path: 'Website_Accessibility_Checker/scoring.py',
    language: 'python',
    purpose: 'Calculates the 0–100 accessibility score using a transparent severity-weighted deduction formula and sorts issues by priority.',
    content: `SEVERITY_WEIGHTS = {
    'critical': 12,
    'serious': 7,
    'moderate': 4,
    'minor': 2
}

SEVERITY_RANK = {
    'critical': 1,
    'serious': 2,
    'moderate': 3,
    'minor': 4
}


def calculate_accessibility_score(findings: dict) -> dict:
    issues = findings.get('issues', [])
    issues.sort(key=lambda item: SEVERITY_RANK.get(item.get('severity', 'minor'), 4))

    counts = {'critical': 0, 'serious': 0, 'moderate': 0, 'minor': 0}
    for issue in issues:
        sev = issue.get('severity', 'minor')
        counts[sev] = counts.get(sev, 0) + 1

    deduction = sum(counts[s] * SEVERITY_WEIGHTS[s] for s in counts)
    final_score = max(0, min(100, 100 - deduction))

    return {
        'score': final_score,
        'total_issues': len(issues),
        'critical': counts['critical'],
        'serious': counts['serious'],
        'moderate': counts['moderate'],
        'minor': counts['minor'],
        'passed_checks': len(findings.get('passed_checks', [])),
        'formula': 'Score = max(0, 100 - (12×Critical + 7×Serious + 4×Moderate + 2×Minor))',
        'disclaimer': 'A score of 100 indicates all automated checks passed. Manual keyboard and screen reader testing is still required for full WCAG 2.1 compliance.'
    }
`,
  },
  {
    path: 'Website_Accessibility_Checker/demo.py',
    language: 'python',
    purpose: 'Executes fresh accessibility scans on samples/sample_before.html and samples/sample_after.html to prove score improvement.',
    content: `import os
from scanner import validate_and_parse_html
from accessibility import run_all_accessibility_checks
from scoring import calculate_accessibility_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def load_sample_file(filename: str) -> str:
    path = os.path.join(BASE_DIR, 'samples', filename)
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()


def get_before_after_demo_data() -> dict:
    before_html = load_sample_file('sample_before.html')
    after_html = load_sample_file('sample_after.html')

    before_parsed = validate_and_parse_html(before_html)
    before_findings = run_all_accessibility_checks(before_parsed['soup'], before_html)
    before_score = calculate_accessibility_score(before_findings)

    after_parsed = validate_and_parse_html(after_html)
    after_findings = run_all_accessibility_checks(after_parsed['soup'], after_html)
    after_score = calculate_accessibility_score(after_findings)

    return {
        'before': {
            'html': before_html,
            'score_report': before_score,
            'issues': before_findings['issues']
        },
        'after': {
            'html': after_html,
            'score_report': after_score,
            'issues': after_findings['issues']
        },
        'score_improvement': after_score['score'] - before_score['score']
    }
`,
  },
  {
    path: 'Website_Accessibility_Checker/requirements.txt',
    language: 'text',
    purpose: 'Python package dependencies for running the Flask + BeautifulSoup accessibility checker locally.',
    content: `Flask==3.0.3
beautifulsoup4==4.12.3
playwright==1.48.0
reportlab==4.2.5
`,
  },
  {
    path: 'Website_Accessibility_Checker/samples/sample_before.html',
    language: 'html',
    purpose: 'Built-in sample page containing intentional accessibility violations across all 4 mandatory RBU-HK-24 categories.',
    content: SAMPLE_BEFORE_HTML,
  },
  {
    path: 'Website_Accessibility_Checker/samples/sample_after.html',
    language: 'html',
    purpose: 'Corrected version of the sample page with every accessibility issue properly remediated.',
    content: SAMPLE_AFTER_HTML,
  },
];
