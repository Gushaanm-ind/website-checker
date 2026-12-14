"""Accessibility checking engine for AccessCheck (RBU-HK-24).

    from checker import analyze
    report = analyze("<html>...</html>")

Modules
-------
accessibility Orchestration: one page in, explained and scored issues out
scanner       HTML parsing and the built-in checks (images, headings, forms, semantics)
contrast      Colour contrast: headless Chromium computed styles, static CSS fallback
layout        Narrow-viewport and 200% zoom overflow/clipping checks (advisory)
suggestions   Rule catalogue: severity, WCAG criterion, explanation, corrected code
scoring       Score, category weights, prioritisation, points per fix
fixer         Automatic corrections per rule, used for the fixed-file download
urlfetch      Validated HTTP(S) download for the URL scanner (SSRF guard, 2 MB cap)
coverage      WCAG 2.2 A/AA coverage map: automated, partial or manual only
demo          Before/after scans of the bundled sample pages
"""

from .accessibility import analyze

__all__ = ["analyze"]
