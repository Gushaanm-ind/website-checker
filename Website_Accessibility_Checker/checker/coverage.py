"""WCAG 2.2 level A and AA coverage map.

The report ends with a score, so the user needs one place that says exactly what
that score does and does not cover. This module is that list: every level A and
AA success criterion in WCAG 2.2, marked

* ``auto``    - the tool checks it end to end within its declared scope;
* ``partial`` - the tool finds the common machine-checkable failures, and a
                person still has to judge the rest;
* ``manual``  - no automated check is attempted, and the entry names the manual
                test that covers it.

The statuses are deliberately conservative: a checker that claims more than it
does is worse than one that says where it stops. 4.1.1 Parsing is absent because
WCAG 2.2 removed it.
"""

AUTOMATED = {"key": "auto", "label": "Automated"}
PARTIAL = {"key": "partial", "label": "Partial"}
MANUAL = {"key": "manual", "label": "Manual only"}

STATUS_LABELS = {"auto": AUTOMATED["label"], "partial": PARTIAL["label"],
                 "manual": MANUAL["label"]}


def _c(criterion, name, level, status, covered, test):
    return {
        "id": criterion,
        "name": name,
        "level": level,
        "status": status,
        "status_label": STATUS_LABELS[status],
        "covered_by": covered,
        "manual_test": test,
    }


PRINCIPLES = [
    {
        "key": "perceivable",
        "label": "1. Perceivable",
        "intro": "Information must be present in a form the user can perceive.",
        "criteria": [
            _c("1.1.1", "Non-text Content", "A", "partial",
               "Image rules: missing alt, empty alt inside a link, file-name or vague alt "
               "(plus axe-core image rules).",
               "Turn images off. Does the alt text still give you everything the picture did? "
               "Use alt=\"\" only for decoration."),
            _c("1.2.1", "Audio-only and Video-only (Prerecorded)", "A", "manual",
               "Not checked.",
               "Play the recording with the screen off: is the same information written down "
               "as a transcript or description?"),
            _c("1.2.2", "Captions (Prerecorded)", "A", "manual",
               "Not checked.",
               "Watch with the sound off: are the spoken words captioned, and do the captions "
               "match what is said?"),
            _c("1.2.3", "Audio Description or Media Alternative (Prerecorded)", "A", "manual",
               "Not checked.",
               "Cover the picture and listen: does an audio description, or a text alternative, "
               "explain what is shown on screen?"),
            _c("1.2.4", "Captions (Live)", "AA", "manual",
               "Not checked.",
               "Watch a live stream: do captions appear while the speaker is talking?"),
            _c("1.2.5", "Audio Description (Prerecorded)", "AA", "manual",
               "Not checked.",
               "Check the player's tracks: is there an audio-description track, not only captions?"),
            _c("1.3.1", "Info and Relationships", "A", "partial",
               "Heading levels, list structure, table header cells, duplicate ids, obsolete "
               "markup and form labels.",
               "Turn CSS off. Does the page still read as a logical outline of headings, "
               "lists and tables?"),
            _c("1.3.2", "Meaningful Sequence", "A", "manual",
               "Not checked.",
               "Read the page with a screen reader: does the DOM order match the visual order?"),
            _c("1.3.3", "Sensory Characteristics", "A", "manual",
               "Not checked.",
               "Do instructions avoid \"click the round button on the right\" and name the "
               "control instead?"),
            _c("1.3.4", "Orientation", "AA", "manual",
               "Not checked.",
               "Rotate the phone. Is the content still usable in landscape and in portrait?"),
            _c("1.3.5", "Identify Input Purpose", "AA", "manual",
               "Not checked (the autocomplete attribute is not inspected).",
               "Do fields carry autocomplete tokens such as email or given-name so browsers "
               "can fill them in?"),
            _c("1.4.1", "Use of Color", "A", "manual",
               "Not checked.",
               "Look for meaning carried by colour alone - red for errors, colour-coded links - "
               "and check whether text or an icon says the same thing."),
            _c("1.4.2", "Audio Control", "A", "manual",
               "Not checked.",
               "Does any audio that starts by itself and lasts more than three seconds have a "
               "pause or volume control?"),
            _c("1.4.3", "Contrast (Minimum)", "AA", "auto",
               "Text contrast measured on the rendered page in headless Chromium (built-in rule "
               "plus axe-core).",
               "Hover, focus and visited states are not sampled: check those by eye or with a "
               "contrast tool."),
            _c("1.4.4", "Resize Text", "AA", "partial",
               "Pinch-zoom blocking in the viewport meta, plus the 200% zoom layout advisory.",
               "Zoom the browser to 200%, then try text-only zoom: nothing may be cut off, "
               "overlap or need sideways scrolling."),
            _c("1.4.5", "Images of Text", "AA", "manual",
               "Not checked.",
               "Find text baked into images - logos, banners, screenshots - and ask whether it "
               "could be real text."),
            _c("1.4.10", "Reflow", "AA", "auto",
               "\"Page scrolls sideways at phone width\": the rendered page at 320 px "
               "(advisory, so it is reported but not scored).",
               "Open the page at 320 px wide: no horizontal scrolling, and nothing cut off."),
            _c("1.4.11", "Non-text Contrast", "AA", "manual",
               "Not measured - the contrast rule reads text only.",
               "Colour-pick borders, icons, chart slices and focus rings against 3:1."),
            _c("1.4.12", "Text Spacing", "AA", "manual",
               "Not checked.",
               "Apply the WCAG text-spacing bookmarklet (line height 1.5, letter spacing 0.12em, "
               "word spacing 0.16em): is any text clipped?"),
            _c("1.4.13", "Content on Hover or Focus", "AA", "manual",
               "Not checked.",
               "Hover a tooltip or menu: can you dismiss it, keep it open while you read, and "
               "does it stay out of the way of other content?"),
        ],
    },
    {
        "key": "operable",
        "label": "2. Operable",
        "intro": "Interface components must be usable with a keyboard and other input devices.",
        "criteria": [
            _c("2.1.1", "Keyboard", "A", "partial",
               "Click-only elements (onclick on a div or span) and controls removed with "
               "tabindex=\"-1\".",
               "Unplug the mouse and complete every task with Tab, Enter and Space."),
            _c("2.1.2", "No Keyboard Trap", "A", "manual",
               "Not checked.",
               "Tab into every widget - menus, date pickers, dialogs - and back out again: focus "
               "must never get stuck."),
            _c("2.1.4", "Character Key Shortcuts", "A", "manual",
               "Not checked.",
               "Press single letters on the page: do shortcuts fire by accident, and can they be "
               "turned off?"),
            _c("2.2.1", "Timing Adjustable", "A", "manual",
               "Not checked.",
               "Find any time limit and check it can be turned off, adjusted or extended beyond "
               "20 seconds."),
            _c("2.2.2", "Pause, Stop, Hide", "A", "manual",
               "Not checked.",
               "Find moving, blinking or auto-updating content and check it can be paused."),
            _c("2.3.1", "Three Flashes or Below Threshold", "A", "manual",
               "Not checked.",
               "Watch for flashing content: nothing may flash more than three times per second."),
            _c("2.4.1", "Bypass Blocks", "A", "partial",
               "Missing <main> landmark.",
               "Press Tab once: does a skip link appear and jump past the navigation?"),
            _c("2.4.2", "Page Titled", "A", "auto",
               "Missing or empty <title> (built-in rule plus axe-core).",
               "Read the browser tab: does the title name this page, not just the site?"),
            _c("2.4.3", "Focus Order", "A", "partial",
               "Positive tabindex values that reorder focus.",
               "Tab through the page: focus should follow the visual order and never jump around."),
            _c("2.4.4", "Link Purpose (In Context)", "A", "partial",
               "Empty link names and vague text such as \"click here\" (plus axe-core link-name).",
               "Read the page as a list of links: does each one make sense with the sentence "
               "around it?"),
            _c("2.4.5", "Multiple Ways", "AA", "manual",
               "Not checked.",
               "Is there a search box or a sitemap as well as the menu?"),
            _c("2.4.6", "Headings and Labels", "AA", "partial",
               "Empty headings, skipped heading levels, and a name on every field.",
               "Do the heading words describe their section, and do labels describe the field?"),
            _c("2.4.7", "Focus Visible", "AA", "manual",
               "Not checked.",
               "Tab through the page: the focused element must always be obvious, with a visible "
               "ring."),
            _c("2.4.11", "Focus Not Obscured (Minimum)", "AA", "manual",
               "Not checked.",
               "Tab to the last item on the page: is it hidden behind a sticky header, banner or "
               "cookie bar?"),
            _c("2.5.1", "Pointer Gestures", "A", "manual",
               "Not checked.",
               "Anything that needs a pinch, swipe or multi-finger gesture: can it be done with "
               "a single pointer too?"),
            _c("2.5.2", "Pointer Cancellation", "A", "manual",
               "Not checked.",
               "Press a button and slide off before releasing: the action should cancel."),
            _c("2.5.3", "Label in Name", "A", "manual",
               "Not checked.",
               "Does the visible text of a button or link appear at the start of its accessible "
               "name (test with voice control)?"),
            _c("2.5.4", "Motion Actuation", "A", "manual",
               "Not checked.",
               "Can a shake or tilt action be turned off and done with a normal control?"),
            _c("2.5.7", "Dragging Movements", "AA", "manual",
               "Not checked.",
               "Is anything drag-only - sliders, sortable lists, map pans - also usable with "
               "clicks or the keyboard?"),
            _c("2.5.8", "Target Size (Minimum)", "AA", "manual",
               "Not checked.",
               "Tap every control with a thumb: targets should be at least 24x24 CSS px, or "
               "spaced so a miss still works."),
        ],
    },
    {
        "key": "understandable",
        "label": "3. Understandable",
        "intro": "Content and operation must be predictable and understandable.",
        "criteria": [
            _c("3.1.1", "Language of Page", "A", "auto",
               "Missing lang on <html> (built-in rule plus axe-core).",
               "Check the lang value matches the page's real language, including regional "
               "variants such as en-GB or hi-IN."),
            _c("3.1.2", "Language of Parts", "AA", "manual",
               "Not checked.",
               "Find a quoted phrase in another language and check it carries its own lang "
               "attribute."),
            _c("3.2.1", "On Focus", "A", "manual",
               "Not checked.",
               "Tab through the page: receiving focus must never submit a form or open a new "
               "window."),
            _c("3.2.2", "On Input", "A", "manual",
               "Not checked.",
               "Change a select or a field: does the page react in a way the user could not "
               "predict?"),
            _c("3.2.3", "Consistent Navigation", "AA", "manual",
               "Not checked.",
               "Open two pages and compare: is the navigation in the same place and order?"),
            _c("3.2.4", "Consistent Identification", "AA", "manual",
               "Not checked.",
               "Is the same icon or label used for the same action everywhere?"),
            _c("3.2.6", "Consistent Help", "A", "manual",
               "Not checked.",
               "Is the help, contact or chat control in the same place on every page?"),
            _c("3.3.1", "Error Identification", "A", "manual",
               "Not checked.",
               "Submit an invalid form: is the error described in text, next to the field that "
               "caused it?"),
            _c("3.3.2", "Labels or Instructions", "A", "partial",
               "Fields with no label, placeholder-only labels and title-only labels (plus "
               "axe-core label rules).",
               "Are format hints and required fields explained before the user submits?"),
            _c("3.3.3", "Error Suggestion", "AA", "manual",
               "Not checked.",
               "Does the error message say how to fix the problem, for example \"Email needs an "
               "@ sign\"?"),
            _c("3.3.4", "Error Prevention (Legal, Financial, Data)", "AA", "manual",
               "Not checked.",
               "Can the user review, correct or confirm before a payment, booking or deletion?"),
            _c("3.3.7", "Redundant Entry", "A", "manual",
               "Not checked.",
               "Fill a multi-step form: is information already given asked for again?"),
            _c("3.3.8", "Accessible Authentication (Minimum)", "AA", "manual",
               "Not checked.",
               "Sign in without a password manager: is there no memory test or puzzle, or is "
               "pasting a code allowed?"),
        ],
    },
    {
        "key": "robust",
        "label": "4. Robust",
        "intro": "Content must work with current and future assistive technology.",
        "criteria": [
            _c("4.1.2", "Name, Role, Value", "A", "partial",
               "Names for links, buttons, frames and form fields, plus duplicate ids (and "
               "axe-core name rules).",
               "Tab to custom widgets - menus, tabs, sliders: is each announced with its role, "
               "name and state?"),
            _c("4.1.3", "Status Messages", "AA", "manual",
               "Not checked.",
               "Trigger a success or error message: is it announced without moving focus?"),
        ],
    },
]


def _all_criteria():
    for principle in PRINCIPLES:
        for criterion in principle["criteria"]:
            yield criterion


def total():
    """How many A and AA criteria the map lists."""
    return sum(1 for _ in _all_criteria())


def summary():
    """Everything the coverage page needs: principles, counts, legends."""
    counts = {"auto": 0, "partial": 0, "manual": 0}
    levels = {"A": 0, "AA": 0}
    for criterion in _all_criteria():
        counts[criterion["status"]] += 1
        levels[criterion["level"]] += 1
    return {
        "principles": PRINCIPLES,
        "counts": counts,
        "levels": levels,
        "total": sum(counts.values()),
    }
