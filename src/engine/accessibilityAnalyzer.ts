export type IssueCategory = 'images' | 'contrast' | 'forms' | 'headings';
export type IssueSeverity = 'critical' | 'serious' | 'moderate' | 'minor';

export interface ContrastDetails {
  foregroundHex: string;
  backgroundHex: string;
  contrastRatio: number;
  requiredRatio: number;
  isLargeText: boolean;
  fontSizePx: number;
  fontWeight: string;
  suggestedForegroundHex: string;
}

export interface AccessibilityIssue {
  id: string;
  ruleId: string;
  title: string;
  category: IssueCategory;
  severity: IssueSeverity;
  elementTag: string;
  selector: string;
  originalSnippet: string;
  whyItMatters: string;
  wcagCriterion: string;
  wcagLevel: 'A' | 'AA';
  suggestion: string;
  correctedSnippet: string;
  contrastDetails?: ContrastDetails;
}

export interface PassedCheck {
  id: string;
  category: IssueCategory;
  title: string;
  detail: string;
  wcagCriterion: string;
}

export interface HeadingNode {
  level: number;
  tag: string;
  text: string;
  selector: string;
  hasIssue: boolean;
  issueNote?: string;
}

export interface CategorySummary {
  category: IssueCategory;
  label: string;
  totalChecked: number;
  issuesCount: number;
  passedCount: number;
  status: 'pass' | 'warn' | 'fail';
}

export interface ScoreFormulaBreakdown {
  baseScore: number;
  criticalCount: number;
  criticalDeduction: number;
  seriousCount: number;
  seriousDeduction: number;
  moderateCount: number;
  moderateDeduction: number;
  minorCount: number;
  minorDeduction: number;
  totalDeduction: number;
  finalScore: number;
}

export interface ScanResult {
  timestamp: string;
  score: number;
  gradeLabel: string;
  totalIssues: number;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  passedChecksCount: number;
  issues: AccessibilityIssue[];
  passedChecks: PassedCheck[];
  categories: Record<IssueCategory, CategorySummary>;
  headingOutline: HeadingNode[];
  formulaBreakdown: ScoreFormulaBreakdown;
  limitationsNote: string[];
  isMalformedWarning?: string;
}

interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

const SEVERITY_ORDER: Record<IssueSeverity, number> = {
  critical: 1,
  serious: 2,
  moderate: 3,
  minor: 4,
};

const SEVERITY_WEIGHTS: Record<IssueSeverity, number> = {
  critical: 12,
  serious: 7,
  moderate: 4,
  minor: 2,
};

function parseCssColor(colorStr: string): RGB | null {
  if (!colorStr) return null;
  const clean = colorStr.trim().toLowerCase();
  if (clean === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  const rgbaMatch = clean.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1], 10),
      g: parseInt(rgbaMatch[2], 10),
      b: parseInt(rgbaMatch[3], 10),
      a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    };
  }

  const hexMatch = clean.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16),
        a: 1,
      };
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }
  return null;
}

function rgbToHex(rgb: { r: number; g: number; b: number }): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

function getRelativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const transform = (c: number) => {
    const sRGB = c / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  const R = transform(rgb.r);
  const G = transform(rgb.g);
  const B = transform(rgb.b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function calculateContrastRatio(fg: { r: number; g: number; b: number }, bg: { r: number; g: number; b: number }): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function suggestAccessibleForeground(
  fg: { r: number; g: number; b: number },
  bg: { r: number; g: number; b: number },
  targetRatio: number
): string {
  const bgLum = getRelativeLuminance(bg);
  const darken = bgLum > 0.35;

  for (let step = 1; step <= 25; step++) {
    const factor = step / 25;
    const candidate = darken
      ? {
          r: Math.round(fg.r * (1 - factor)),
          g: Math.round(fg.g * (1 - factor)),
          b: Math.round(fg.b * (1 - factor)),
        }
      : {
          r: Math.round(fg.r + (255 - fg.r) * factor),
          g: Math.round(fg.g + (255 - fg.g) * factor),
          b: Math.round(fg.b + (255 - fg.b) * factor),
        };
    if (calculateContrastRatio(candidate, bg) >= targetRatio + 0.2) {
      return rgbToHex(candidate);
    }
  }
  return darken ? '#0F172A' : '#FFFFFF';
}

function buildElementSelector(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (el.id) {
    return `${tag}#${el.id}`;
  }
  const classAttr = el.getAttribute('class');
  if (classAttr && classAttr.trim()) {
    const firstClasses = classAttr
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join('.');
    return `${tag}.${firstClasses}`;
  }
  const nameAttr = el.getAttribute('name');
  if (nameAttr) {
    return `${tag}[name="${nameAttr}"]`;
  }
  const parent = el.parentElement;
  if (parent) {
    const siblings = Array.from(parent.children).filter((c) => c.tagName === el.tagName);
    if (siblings.length > 1) {
      const idx = siblings.indexOf(el) + 1;
      return `${parent.tagName.toLowerCase()} > ${tag}:nth-of-type(${idx})`;
    }
    return `${parent.tagName.toLowerCase()} > ${tag}`;
  }
  return tag;
}

function getCleanOuterHTML(el: Element): string {
  const raw = el.outerHTML.trim();
  if (raw.length <= 260) return raw;
  const openTagMatch = raw.match(/^<[^>]+>/);
  if (openTagMatch && el.tagName.toLowerCase() !== 'img' && el.tagName.toLowerCase() !== 'input') {
    const innerText = (el.textContent || '').trim().slice(0, 70);
    return `${openTagMatch[0]}${innerText}${innerText.length >= 70 ? '...' : ''}</${el.tagName.toLowerCase()}>`;
  }
  return raw.slice(0, 260) + '...';
}

function resolveEffectiveBackgroundColor(el: Element, win: Window): RGB | null {
  let current: Element | null = el;
  while (current && current.nodeType === 1) {
    const style = win.getComputedStyle(current);
    if (style.backgroundImage && style.backgroundImage !== 'none') {
      // Cannot reliably determine contrast over background image/gradient without solid fallback
      const bgParsed = parseCssColor(style.backgroundColor);
      if (!bgParsed || bgParsed.a === 0) {
        return null;
      }
    }
    const parsed = parseCssColor(style.backgroundColor);
    if (parsed && parsed.a > 0.1) {
      return parsed;
    }
    current = current.parentElement;
  }
  return { r: 255, g: 255, b: 255, a: 1 };
}

function inferImageAltSuggestion(img: Element, index: number): string {
  const src = img.getAttribute('src') || '';
  const parentText = (img.parentElement?.textContent || '').trim();
  if (src.includes('Hackathon Main Stage') || parentText.toLowerCase().includes('hackathon')) {
    return 'Students collaborating on laptops at the 24-hour Hackathon Main Stage';
  }
  if (src.includes('Robotics Arena') || parentText.toLowerCase().includes('robotics')) {
    return 'Autonomous line-follower robot navigating the Robotics Arena track';
  }
  if (parentText && parentText.length > 5 && parentText.length < 110) {
    return `Illustration for ${parentText.replace(/\.$/, '')}`;
  }
  return `Descriptive text explaining the purpose of image #${index + 1}`;
}

function inferInputLabelSuggestion(el: Element, index: number): { labelText: string; suggestedId: string } {
  const name = el.getAttribute('name') || '';
  const placeholder = el.getAttribute('placeholder') || '';
  const type = el.getAttribute('type') || el.tagName.toLowerCase();

  if (placeholder) {
    const cleaned = placeholder
      .replace(/^(enter|choose|type|select)\s+(your\s+)?/i, '')
      .replace(/\.+$/, '')
      .trim();
    const labelText = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    const slug = (name || labelText)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return { labelText: labelText || 'Form Field', suggestedId: el.id || slug || `field-${index + 1}` };
  }

  if (name) {
    const words = name
      .replace(/[_-]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return { labelText: words, suggestedId: el.id || slug };
  }

  return {
    labelText: `${type.charAt(0).toUpperCase() + type.slice(1)} Field ${index + 1}`,
    suggestedId: el.id || `input-field-${index + 1}`,
  };
}

export function analyzeHtmlAccessibility(rawHtml: string): ScanResult {
  const issues: AccessibilityIssue[] = [];
  const passedChecks: PassedCheck[] = [];
  const limitationsNote: string[] = [
    'Automated checks verify DOM structure, attributes, and computed CSS contrast (~50% of WCAG criteria). Manual testing with keyboard navigation and a screen reader (NVDA/VoiceOver) is still required for full WCAG 2.1 compliance.',
  ];

  let isMalformedWarning: string | undefined;
  const trimmed = rawHtml.trim();
  if (!/<[a-z][\s\S]*>/i.test(trimmed)) {
    isMalformedWarning =
      'The submitted text does not contain valid HTML tags. Plain text was wrapped in a document body for analysis.';
  }

  // Create isolated offscreen sandbox iframe to compute real browser styles safely without running scripts
  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-same-origin');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '1024px';
  iframe.style.height = '768px';
  iframe.style.visibility = 'hidden';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      throw new Error('Could not initialize isolated DOM analyzer.');
    }

    // Strip executable <script> tags before injecting into analysis frame for security
    const safeHtml = rawHtml.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    doc.open();
    doc.write(safeHtml);
    doc.close();

    let issueCounter = 1;
    const nextIssueId = () => `ISS-${String(issueCounter++).padStart(3, '0')}`;

    // =========================================================================
    // MODULE 2A: MISSING IMAGE ALTERNATIVE TEXT (WCAG 1.1.1)
    // =========================================================================
    const images = Array.from(doc.querySelectorAll('img'));
    let imagesPassed = 0;
    let imagesIssues = 0;

    images.forEach((img, idx) => {
      const hasAlt = img.hasAttribute('alt');
      const altVal = img.getAttribute('alt') ?? '';
      const role = img.getAttribute('role');
      const ariaHidden = img.getAttribute('aria-hidden');
      const selector = buildElementSelector(img);
      const originalSnippet = getCleanOuterHTML(img);
      const suggestedAlt = inferImageAltSuggestion(img, idx);

      if (!hasAlt) {
        imagesIssues++;
        const fixedEl = img.cloneNode(false) as Element;
        fixedEl.setAttribute('alt', suggestedAlt);
        issues.push({
          id: nextIssueId(),
          ruleId: 'img-alt-missing',
          title: 'Image Missing Alternative Text (alt attribute)',
          category: 'images',
          severity: 'critical',
          elementTag: '<img>',
          selector,
          originalSnippet,
          whyItMatters:
            'Screen readers cannot see images. When an <img> tag has no alt attribute at all, assistive technologies often read out the raw image file path or URL, confusing blind and low-vision users.',
          wcagCriterion: 'WCAG 2.1 SC 1.1.1 — Non-text Content',
          wcagLevel: 'A',
          suggestion: `Add a descriptive alt="${suggestedAlt}" attribute that communicates the image's meaning, or use alt="" if the image is purely decorative.`,
          correctedSnippet: getCleanOuterHTML(fixedEl),
        });
      } else if (altVal.trim() === '') {
        const isExplicitlyDecorative = role === 'presentation' || role === 'none' || ariaHidden === 'true';
        if (!isExplicitlyDecorative) {
          imagesIssues++;
          const fixedEl = img.cloneNode(false) as Element;
          fixedEl.setAttribute('alt', suggestedAlt);
          issues.push({
            id: nextIssueId(),
            ruleId: 'img-alt-empty-unconfirmed',
            title: 'Empty Alt Attribute on Potentially Meaningful Image',
            category: 'images',
            severity: 'moderate',
            elementTag: '<img>',
            selector,
            originalSnippet,
            whyItMatters:
              'An empty alt="" tells screen readers to skip the image completely. While valid for decorative borders or spacers, if this image conveys real content, blind users will miss it.',
            wcagCriterion: 'WCAG 2.1 SC 1.1.1 — Non-text Content',
            wcagLevel: 'A',
            suggestion: `If the image conveys information, add descriptive text such as alt="${suggestedAlt}". If it is purely decorative, add role="presentation" to make that intent explicit.`,
            correctedSnippet: getCleanOuterHTML(fixedEl),
          });
        } else {
          imagesPassed++;
          passedChecks.push({
            id: `PASS-IMG-${idx}`,
            category: 'images',
            title: 'Decorative image properly marked with empty alt="" and presentation role',
            detail: selector,
            wcagCriterion: 'WCAG 1.1.1',
          });
        }
      } else if (
        /\.(jpg|jpeg|png|gif|svg|webp|bmp|avif)$/i.test(altVal.trim()) ||
        /^(img|dsc|image|photo|picture|untitled|screenshot)[-_]?\d*$/i.test(altVal.trim())
      ) {
        imagesIssues++;
        const fixedEl = img.cloneNode(false) as Element;
        fixedEl.setAttribute('alt', suggestedAlt);
        issues.push({
          id: nextIssueId(),
          ruleId: 'img-alt-filename',
          title: `Unhelpful Filename Used as Alt Text ("${altVal.trim()}")`,
          category: 'images',
          severity: 'serious',
          elementTag: '<img>',
          selector,
          originalSnippet,
          whyItMatters:
            `Screen readers will literally announce "${altVal.trim()}" to the user. Camera filenames or generic placeholder words like "image" do not explain what is shown in the picture.`,
          wcagCriterion: 'WCAG 2.1 SC 1.1.1 — Non-text Content',
          wcagLevel: 'A',
          suggestion: `Replace the filename "${altVal.trim()}" with a concise human description such as "${suggestedAlt}".`,
          correctedSnippet: getCleanOuterHTML(fixedEl),
        });
      } else {
        imagesPassed++;
        passedChecks.push({
          id: `PASS-IMG-${idx}`,
          category: 'images',
          title: `Image provides meaningful alt text ("${altVal.slice(0, 45)}")`,
          detail: selector,
          wcagCriterion: 'WCAG 1.1.1',
        });
      }
    });

    // =========================================================================
    // MODULE 2B: COLOR CONTRAST (WCAG 1.4.3 AA — 4.5:1 Normal, 3.0:1 Large)
    // =========================================================================
    const textElements = Array.from(
      doc.body ? doc.body.querySelectorAll('h1, h2, h3, h4, h5, h6, p, a, span, div, button, label, li, td, th') : []
    );
    let contrastChecked = 0;
    let contrastPassed = 0;
    let contrastIssues = 0;
    let skippedBgImageElements = 0;

    textElements.forEach((el, idx) => {
      // Only inspect elements that directly contain non-empty text nodes
      const hasDirectText = Array.from(el.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && (node.textContent || '').trim().length > 0
      );
      if (!hasDirectText) return;

      const style = win.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return;

      const fgRgb = parseCssColor(style.color);
      const bgRgb = resolveEffectiveBackgroundColor(el, win);

      if (!fgRgb || !bgRgb) {
        skippedBgImageElements++;
        return;
      }

      contrastChecked++;
      const fontSizePx = parseFloat(style.fontSize) || 16;
      const fontWeight = style.fontWeight || '400';
      const isBold = parseInt(fontWeight, 10) >= 700 || fontWeight === 'bold';
      // WCAG large text definition: >= 18pt (24px) or >= 14pt bold (~18.66px)
      const isLargeText = fontSizePx >= 24 || (fontSizePx >= 18.66 && isBold);
      const requiredRatio = isLargeText ? 3.0 : 4.5;

      const ratio = calculateContrastRatio(fgRgb, bgRgb);
      const fgHex = rgbToHex(fgRgb);
      const bgHex = rgbToHex(bgRgb);
      const selector = buildElementSelector(el);

      if (ratio < requiredRatio) {
        contrastIssues++;
        const suggestedFgHex = suggestAccessibleForeground(fgRgb, bgRgb, requiredRatio);
        const originalSnippet = getCleanOuterHTML(el);
        const fixedEl = el.cloneNode(true) as HTMLElement;
        fixedEl.style.color = suggestedFgHex;
        if (el.tagName.toLowerCase() === 'button') {
          fixedEl.style.backgroundColor = '#1D4ED8';
          fixedEl.style.color = '#FFFFFF';
        }

        const severity: IssueSeverity = ratio < 2.5 ? 'critical' : 'serious';

        issues.push({
          id: nextIssueId(),
          ruleId: 'color-contrast-aa',
          title: `Low Text Contrast Ratio (${ratio}:1 vs required ${requiredRatio}:1)`,
          category: 'contrast',
          severity,
          elementTag: `<${el.tagName.toLowerCase()}>`,
          selector,
          originalSnippet,
          whyItMatters:
            `This text has a contrast ratio of only ${ratio}:1 between foreground (${fgHex}) and background (${bgHex}). Users with low vision, color blindness, or glare on their screens will struggle to read it.`,
          wcagCriterion: 'WCAG 2.1 SC 1.4.3 — Contrast (Minimum)',
          wcagLevel: 'AA',
          suggestion: `Change the text color from ${fgHex} to ${suggestedFgHex} (or darken the button background) to achieve at least a ${requiredRatio}:1 contrast ratio for ${
            isLargeText ? 'large text' : 'normal text'
          }.`,
          correctedSnippet: getCleanOuterHTML(fixedEl),
          contrastDetails: {
            foregroundHex: fgHex,
            backgroundHex: bgHex,
            contrastRatio: ratio,
            requiredRatio,
            isLargeText,
            fontSizePx: Math.round(fontSizePx),
            fontWeight,
            suggestedForegroundHex: suggestedFgHex,
          },
        });
      } else {
        contrastPassed++;
        if (contrastPassed <= 8) {
          passedChecks.push({
            id: `PASS-CONTRAST-${idx}`,
            category: 'contrast',
            title: `Sufficient contrast ratio ${ratio}:1 (${fgHex} on ${bgHex})`,
            detail: selector,
            wcagCriterion: 'WCAG 1.4.3',
          });
        }
      }
    });

    if (skippedBgImageElements > 0) {
      limitationsNote.push(
        `${skippedBgImageElements} element(s) used a CSS background-image or gradient without an opaque fallback color; contrast over complex images must be verified manually.`
      );
    }

    // =========================================================================
    // MODULE 2C: MISSING FORM LABELS (WCAG 1.3.1 & 3.3.2)
    // =========================================================================
    const formControls = Array.from(
      doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), select, textarea')
    );
    let formsPassed = 0;
    let formsIssues = 0;

    formControls.forEach((ctrl, idx) => {
      const id = ctrl.getAttribute('id');
      const ariaLabel = (ctrl.getAttribute('aria-label') || '').trim();
      const ariaLabelledBy = (ctrl.getAttribute('aria-labelledby') || '').trim();
      const hasExplicitLabel = id ? Boolean(doc.querySelector(`label[for="${CSS.escape(id)}"]`)) : false;
      const hasWrappingLabel = Boolean(ctrl.closest('label'));
      const hasValidAriaLabelledBy =
        ariaLabelledBy.length > 0 &&
        ariaLabelledBy
          .split(/\s+/)
          .some((refId) => Boolean(doc.getElementById(refId)?.textContent?.trim()));

      const selector = buildElementSelector(ctrl);
      const originalSnippet = getCleanOuterHTML(ctrl);

      if (!hasExplicitLabel && !hasWrappingLabel && !ariaLabel && !hasValidAriaLabelledBy) {
        formsIssues++;
        const { labelText, suggestedId } = inferInputLabelSuggestion(ctrl, idx);
        const fixedCtrl = ctrl.cloneNode(true) as Element;
        fixedCtrl.setAttribute('id', suggestedId);
        const hasPlaceholderOnly = Boolean(ctrl.getAttribute('placeholder'));

        issues.push({
          id: nextIssueId(),
          ruleId: 'form-label-missing',
          title: hasPlaceholderOnly
            ? `Form Control Relies Only on Placeholder Without a <label>`
            : `Form Input Missing Accessible Label`,
          category: 'forms',
          severity: 'critical',
          elementTag: `<${ctrl.tagName.toLowerCase()}>`,
          selector,
          originalSnippet,
          whyItMatters: hasPlaceholderOnly
            ? 'Placeholder text disappears as soon as a user starts typing and is not consistently announced as an accessible name by screen readers. Every form control needs a persistent <label>.'
            : 'Without an associated <label for="...">, aria-label, or aria-labelledby attribute, screen reader users tabbing into this control hear only "edit text blank" with no clue what data to enter.',
          wcagCriterion: 'WCAG 2.1 SC 1.3.1 (Info & Relationships) & SC 3.3.2 (Labels or Instructions)',
          wcagLevel: 'A',
          suggestion: `Add a visible <label for="${suggestedId}">${labelText}</label> element and set id="${suggestedId}" on the <${ctrl.tagName.toLowerCase()}> element.`,
          correctedSnippet: `<label for="${suggestedId}">${labelText}</label>\n${getCleanOuterHTML(fixedCtrl)}`,
        });
      } else {
        formsPassed++;
        passedChecks.push({
          id: `PASS-FORM-${idx}`,
          category: 'forms',
          title: `Form control has an associated accessible label`,
          detail: selector,
          wcagCriterion: 'WCAG 1.3.1 / 3.3.2',
        });
      }
    });

    // =========================================================================
    // MODULE 2D: HEADING STRUCTURE (WCAG 1.3.1 & 2.4.6)
    // =========================================================================
    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    const headingOutline: HeadingNode[] = [];
    let headingsPassed = 0;
    let headingsIssues = 0;

    const h1Elements = headings.filter((h) => h.tagName.toLowerCase() === 'h1');

    if (headings.length === 0 || h1Elements.length === 0) {
      headingsIssues++;
      const firstHeading = headings[0];
      const originalSnippet = firstHeading
        ? getCleanOuterHTML(firstHeading)
        : '<body>\n  <!-- No <h1> heading found in document -->\n</body>';
      const innerHeadingText = firstHeading?.textContent?.trim() || 'Primary Page Title';

      issues.push({
        id: nextIssueId(),
        ruleId: 'heading-missing-h1',
        title: 'Page Is Missing a Primary <h1> Heading',
        category: 'headings',
        severity: 'serious',
        elementTag: firstHeading ? `<${firstHeading.tagName.toLowerCase()}>` : '<body>',
        selector: firstHeading ? buildElementSelector(firstHeading) : 'body',
        originalSnippet,
        whyItMatters:
          'Screen reader users frequently press the "1" shortcut key to jump straight to the main <h1> heading to understand what the page is about. Without an <h1>, the page lacks a primary title landmark.',
        wcagCriterion: 'WCAG 2.1 SC 1.3.1 (Info & Relationships) & SC 2.4.6 (Headings and Labels)',
        wcagLevel: 'AA',
        suggestion: 'Ensure every page starts its main content hierarchy with a single descriptive <h1> heading.',
        correctedSnippet: `<h1>${innerHeadingText}</h1>`,
      });
    }

    let previousLevel = 0;
    let seenFirstH1 = false;
    let h1CountSoFar = 0;

    headings.forEach((h, idx) => {
      const level = parseInt(h.tagName.substring(1), 10);
      const text = (h.textContent || '').trim();
      const selector = buildElementSelector(h);
      const originalSnippet = getCleanOuterHTML(h);
      let nodeHasIssue = false;
      let issueNote: string | undefined;

      if (!text) {
        nodeHasIssue = true;
        issueNote = 'Empty heading';
        headingsIssues++;
        issues.push({
          id: nextIssueId(),
          ruleId: 'heading-empty',
          title: `Empty <h${level}> Heading Contains No Text`,
          category: 'headings',
          severity: 'serious',
          elementTag: `<h${level}>`,
          selector,
          originalSnippet,
          whyItMatters:
            'Screen readers announce that a heading is present, leaving the user confused when no text is read aloud.',
          wcagCriterion: 'WCAG 2.1 SC 2.4.6 — Headings and Labels',
          wcagLevel: 'AA',
          suggestion: 'Add descriptive heading text or remove the empty heading tag.',
          correctedSnippet: `<h${level}>Section Heading Title</h${level}>`,
        });
      } else {
        if (level === 1) {
          h1CountSoFar++;
          seenFirstH1 = true;
          if (h1CountSoFar > 1) {
            nodeHasIssue = true;
            issueNote = 'Duplicate <h1> (use <h2> for sub-sections)';
            headingsIssues++;
            issues.push({
              id: nextIssueId(),
              ruleId: 'heading-multiple-h1',
              title: `Multiple <h1> Headings Found ("${text.slice(0, 45)}")`,
              category: 'headings',
              severity: 'moderate',
              elementTag: '<h1>',
              selector,
              originalSnippet,
              whyItMatters:
                'A webpage should generally have a single primary <h1> representing the document title, similar to a book title. Using multiple <h1> tags flattens the document hierarchy for assistive technology users.',
              wcagCriterion: 'WCAG 2.1 SC 1.3.1 — Info and Relationships',
              wcagLevel: 'A',
              suggestion: `Convert this secondary <h1> into an <h2> section heading so it nests cleanly under the main page title.`,
              correctedSnippet: `<h2>${text}</h2>`,
            });
          }
        } else if (!seenFirstH1 && h1Elements.length > 0 && idx === 0) {
          nodeHasIssue = true;
          issueNote = `<h${level}> appears before the page's main <h1>`;
          headingsIssues++;
          issues.push({
            id: nextIssueId(),
            ruleId: 'heading-before-h1',
            title: `Sub-heading <h${level}> Appears Before the Primary <h1>`,
            category: 'headings',
            severity: 'moderate',
            elementTag: `<h${level}>`,
            selector,
            originalSnippet,
            whyItMatters:
              `Starting a document with an <h${level}> before the main <h1> breaks the logical top-down outline when screen reader users list all page headings.`,
            wcagCriterion: 'WCAG 2.1 SC 1.3.1 — Info and Relationships',
            wcagLevel: 'A',
            suggestion:
              'If this text is a decorative subtitle or kicker above the main title, use a styled <p class="kicker"> tag instead of a heading tag.',
            correctedSnippet: `<p class="kicker">${text}</p>`,
          });
        } else if (previousLevel > 0 && level > previousLevel + 1) {
          const expectedLevel = previousLevel + 1;
          nodeHasIssue = true;
          issueNote = `Skipped from <h${previousLevel}> to <h${level}>`;
          headingsIssues++;
          issues.push({
            id: nextIssueId(),
            ruleId: 'heading-skipped-level',
            title: `Skipped Heading Level: <h${previousLevel}> Directly to <h${level}>`,
            category: 'headings',
            severity: 'serious',
            elementTag: `<h${level}>`,
            selector,
            originalSnippet,
            whyItMatters:
              `Jumping from <h${previousLevel}> straight to <h${level}> skips <h${expectedLevel}>. Screen reader users navigating by heading outline may assume they missed an entire intermediate section.`,
            wcagCriterion: 'WCAG 2.1 SC 1.3.1 (Info & Relationships) & SC 2.4.6 (Headings and Labels)',
            wcagLevel: 'A',
            suggestion: `Change <h${level}> to <h${expectedLevel}> to maintain a sequential hierarchy, and use CSS font-size if you want smaller visual text.`,
            correctedSnippet: `<h${expectedLevel}>${text}</h${expectedLevel}>`,
          });
        }

        if (!nodeHasIssue) {
          headingsPassed++;
          passedChecks.push({
            id: `PASS-HEADING-${idx}`,
            category: 'headings',
            title: `Heading <h${level}> ("${text.slice(0, 40)}") follows valid hierarchy`,
            detail: selector,
            wcagCriterion: 'WCAG 1.3.1 / 2.4.6',
          });
        }
      }

      previousLevel = level;
      headingOutline.push({
        level,
        tag: `h${level}`,
        text: text || '(Empty heading)',
        selector,
        hasIssue: nodeHasIssue,
        issueNote,
      });
    });

    // Sort issues by priority (Critical -> Serious -> Moderate -> Minor)
    issues.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

    // Calculate counts and transparent score formula
    const criticalCount = issues.filter((i) => i.severity === 'critical').length;
    const seriousCount = issues.filter((i) => i.severity === 'serious').length;
    const moderateCount = issues.filter((i) => i.severity === 'moderate').length;
    const minorCount = issues.filter((i) => i.severity === 'minor').length;

    const criticalDeduction = criticalCount * SEVERITY_WEIGHTS.critical;
    const seriousDeduction = seriousCount * SEVERITY_WEIGHTS.serious;
    const moderateDeduction = moderateCount * SEVERITY_WEIGHTS.moderate;
    const minorDeduction = minorCount * SEVERITY_WEIGHTS.minor;
    const totalDeduction = criticalDeduction + seriousDeduction + moderateDeduction + minorDeduction;
    const finalScore = Math.max(0, Math.min(100, 100 - totalDeduction));

    const gradeLabel =
      finalScore >= 90
        ? 'Excellent (Automated Checks Passed)'
        : finalScore >= 75
        ? 'Good (Minor Remediation Needed)'
        : finalScore >= 50
        ? 'Needs Improvement (Barriers Detected)'
        : 'Poor (Critical Accessibility Barriers)';

    const categories: Record<IssueCategory, CategorySummary> = {
      images: {
        category: 'images',
        label: 'Image Alt Text',
        totalChecked: images.length,
        issuesCount: imagesIssues,
        passedCount: imagesPassed,
        status: imagesIssues === 0 ? 'pass' : 'fail',
      },
      contrast: {
        category: 'contrast',
        label: 'Color Contrast',
        totalChecked: contrastChecked,
        issuesCount: contrastIssues,
        passedCount: contrastPassed,
        status: contrastIssues === 0 ? 'pass' : 'fail',
      },
      forms: {
        category: 'forms',
        label: 'Form Labels',
        totalChecked: formControls.length,
        issuesCount: formsIssues,
        passedCount: formsPassed,
        status: formsIssues === 0 ? 'pass' : 'fail',
      },
      headings: {
        category: 'headings',
        label: 'Heading Structure',
        totalChecked: Math.max(headings.length, 1),
        issuesCount: headingsIssues,
        passedCount: headingsPassed,
        status: headingsIssues === 0 ? 'pass' : 'fail',
      },
    };

    return {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      score: finalScore,
      gradeLabel,
      totalIssues: issues.length,
      criticalCount,
      seriousCount,
      moderateCount,
      minorCount,
      passedChecksCount: passedChecks.length,
      issues,
      passedChecks,
      categories,
      headingOutline,
      formulaBreakdown: {
        baseScore: 100,
        criticalCount,
        criticalDeduction,
        seriousCount,
        seriousDeduction,
        moderateCount,
        moderateDeduction,
        minorCount,
        minorDeduction,
        totalDeduction,
        finalScore,
      },
      limitationsNote,
      isMalformedWarning,
    };
  } finally {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }
}

export function applyFixToHtmlSource(currentHtml: string, issue: AccessibilityIssue): string {
  if (currentHtml.includes(issue.originalSnippet)) {
    return currentHtml.replace(issue.originalSnippet, issue.correctedSnippet);
  }
  // Fallback fuzzy match ignoring attribute quote spacing
  const trimmedOrig = issue.originalSnippet.trim();
  if (currentHtml.includes(trimmedOrig)) {
    return currentHtml.replace(trimmedOrig, issue.correctedSnippet);
  }
  return currentHtml;
}
