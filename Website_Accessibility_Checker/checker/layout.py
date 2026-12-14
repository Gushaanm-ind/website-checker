"""Narrow-width layout checks: reflow at 320 px and 200% zoom.

WCAG 1.4.10 (Reflow) asks that content can be read at a 320 CSS px viewport -
roughly a phone held upright - without scrolling in two directions. WCAG 1.4.4
(Resize Text) asks that text can be enlarged to 200% without losing content;
pressing the browser zoom twice halves the CSS viewport, so rendering the page
at 640 px is the usual way to test it.

Both checks are measured in the same headless Chromium pass that already
measures colour contrast: the viewport is resized, the layout is allowed to
settle, and the DOM is inspected for

* elements whose right edge sticks out past the viewport (sideways scrolling);
* text boxes that hide their own content (``overflow: hidden`` with a larger
  scroll size), which is how clipped text appears.

These findings are advisory: they depend on the viewport used for rendering, so
they are reported but deliberately left out of the weighted score.
"""

VIEWPORTS = (
    {"rule": "reflow-320", "width": 320, "height": 800},
    {"rule": "zoom-200", "width": 640, "height": 900},
)

# Runs inside the page. Elements that are offscreen to the left (skip links),
# hidden by CSS, or inside an <svg> are ignored: they are not content the user
# would have to scroll to reach.
LAYOUT_JS = r"""
() => {
  const vw = document.documentElement.clientWidth;
  const docWidth = document.documentElement.scrollWidth;
  const skip = new Set(['SCRIPT', 'STYLE', 'TITLE', 'NOSCRIPT', 'HEAD', 'META',
                        'LINK', 'TEMPLATE', 'BR', 'BASE']);
  const path = (el) => {
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 4) {
      let part = node.tagName.toLowerCase();
      if (node.id) part += '#' + node.id;
      else if (node.className && typeof node.className === 'string') {
        part += '.' + node.className.trim().split(/\s+/).slice(0, 2).join('.');
      }
      if (node.parentElement) {
        const sameTag = Array.from(node.parentElement.children)
          .filter((child) => child.tagName === node.tagName);
        if (sameTag.length > 1) part += ':nth-of-type(' + (sameTag.indexOf(node) + 1) + ')';
      }
      parts.unshift(part);
      node = node.parentElement;
    }
    return parts.join(' > ');
  };
  const visible = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 1 && rect.height >= 1;
  };
  const offenders = [];
  const clipped = [];
  document.querySelectorAll('body *').forEach((el) => {
    if (skip.has(el.tagName)) return;
    if (el.closest('svg')) return;
    if (!visible(el)) return;
    const rect = el.getBoundingClientRect();
    if (rect.right < 0) return;                       // parked offscreen on purpose
    // A broken image whose alt text is shown collapses to the size of that
    // text, hiding the fixed width it would paint at. Fall back to the width
    // attribute when no CSS max-width would clamp it.
    let right = rect.right;
    let width = rect.width;
    if (el.tagName === 'IMG' && el.naturalWidth === 0) {
      const attrWidth = parseInt(el.getAttribute('width') || '', 10);
      const maxWidth = getComputedStyle(el).maxWidth;
      if (attrWidth > 0 && (maxWidth === 'none' || maxWidth === '')) {
        right = Math.max(right, rect.left + attrWidth);
        width = Math.max(width, attrWidth);
      }
    }
    const parent = el.parentElement;
    const parentRect = parent ? parent.getBoundingClientRect() : null;
    const parentOverflows = parentRect !== null && parentRect.right > vw + 1;
    if (right > vw + 1 && !parentOverflows) {
      offenders.push({
        path: path(el),
        snippet: (el.outerHTML || '').slice(0, 200),
        text: (el.textContent || '').trim().slice(0, 70),
        right: Math.round(right),
        width: Math.round(width),
      });
    }
    const style = getComputedStyle(el);
    const hidesX = style.overflowX === 'hidden' || style.overflowX === 'clip';
    const hidesY = style.overflowY === 'hidden' || style.overflowY === 'clip';
    if (!hidesX && !hidesY) return;
    if (['TEXTAREA', 'INPUT', 'SELECT', 'OPTION'].includes(el.tagName)) return;
    const cutWidth = el.scrollWidth - el.clientWidth;
    const cutHeight = el.scrollHeight - el.clientHeight;
    if ((hidesX && cutWidth > 1) || (hidesY && cutHeight > 1)) {
      clipped.push({
        path: path(el),
        snippet: (el.outerHTML || '').slice(0, 200),
        text: (el.textContent || '').trim().slice(0, 70),
        cutWidth: Math.max(cutWidth, 0),
        cutHeight: Math.max(cutHeight, 0),
        contentWidth: el.scrollWidth,
        boxWidth: el.clientWidth,
        contentHeight: el.scrollHeight,
        boxHeight: el.clientHeight,
      });
    }
  });
  return {
    viewport: vw,
    docWidth: docWidth,
    offenders: offenders.slice(0, 8),
    clipped: clipped.slice(0, 8),
    offenderCount: offenders.length,
    clippedCount: clipped.length,
  };
}
"""

MAX_ELEMENTS_PER_RULE = 8


def analyse(page):
    """Resize an open page and collect overflow/clipping per viewport.

    Returns ``{rule_id: [element dicts]}``. A rule present with an empty list
    means the check ran and the page passed; a rule missing from the dict means
    it could not be measured.
    """
    results = {}
    for spec in VIEWPORTS:
        try:
            page.set_viewport_size({"width": spec["width"], "height": spec["height"]})
            page.wait_for_timeout(80)  # let the layout settle after the resize
            data = page.evaluate(LAYOUT_JS)
        except Exception:
            continue
        results[spec["rule"]] = _elements(data, spec)
    return results


def _elements(data, spec):
    viewport = int(data.get("viewport") or spec["width"])
    page_width = int(data.get("docWidth") or viewport)
    elements = []

    for item in data.get("offenders", []):
        elements.append({
            "location": item.get("path") or "document",
            "snippet": item.get("snippet") or "",
            "text": item.get("text") or "",
            "note": ("Right edge sits at {} px in a {} px viewport, so the page is "
                     "{} px wide and has to be dragged sideways.").format(
                item.get("right"), viewport, page_width),
            "suggestion": "Let it shrink: max-width: 100% and height: auto, or a media query.",
        })

    for item in data.get("clipped", []):
        note = ("This box hides {} px of its own content").format(
            item.get("cutWidth") or item.get("cutHeight"))
        if item.get("cutWidth"):
            note += " (content {} px wide inside a {} px box)".format(
                item.get("contentWidth"), item.get("boxWidth"))
        else:
            note += " (content {} px tall inside a {} px box)".format(
                item.get("contentHeight"), item.get("boxHeight"))
        elements.append({
            "location": item.get("path") or "document",
            "snippet": item.get("snippet") or "",
            "text": item.get("text") or "",
            "note": note + ".",
            "suggestion": "Remove overflow: hidden from blocks that hold text, or let them wrap.",
        })

    if page_width > viewport + 1 and not elements:
        # Something pushes the page wider but no single element could be blamed
        # (usually a body margin or a min-width on a wrapper).
        elements.append({
            "location": "<body>",
            "snippet": "document is {} px wide".format(page_width),
            "note": ("The page is {} px wide in a {} px viewport even though no single "
                     "element could be isolated.").format(page_width, viewport),
            "suggestion": "Look for min-width or fixed widths on wrappers and images.",
        })

    return elements[:MAX_ELEMENTS_PER_RULE]
