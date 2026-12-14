#!/usr/bin/env python3
"""Guard the per-fix point arithmetic on the report.

The report prints, for each priority row, what fixing that rule alone is worth
("+3 points") and the score it claims you will land on. Both come from
checker/scoring.py re-running the same formula with one rule passing. This test
proves the promise against a real re-scan:

  1. scan samples/sample_before.html;
  2. for three priority rules, apply that fix with checker.fixer and scan the
     corrected HTML again - the new score must equal score_if_fixed, and the
     difference from 64 must equal the printed points. One of them is the form
     label fix, which repairs three label rules in a single pass: its promise
     is the group's, not one rule's, and the re-scan proves it;
  3. on a page that really does overflow at 320 px, the advisory rows must
     promise 0 points and no change, because they are outside the formula;
  4. samples/sample_after.html must still score a clean 100 with no findings,
     so there is nothing for the pricing to quote.

The image rules are priority rows whose fixers edit only their own markup. The
label fix deliberately repairs the placeholder and title variants as well, so
the report must quote the group's gain there - this test fails if it ever goes
back to pricing that fix as one rule.

Run it from the project root with the virtual environment active:

    .venv/bin/python tests/test_points.py

It scans in-process and needs no server, so a dev server on 5050 can keep
running.
"""

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from checker import accessibility, fixer  # noqa: E402  (needs the path above)

SAMPLE = os.path.join(ROOT, "samples", "sample_before.html")
SAMPLE_AFTER = os.path.join(ROOT, "samples", "sample_after.html")
EXPECTED_SCORE = 64
EXPECTED_AFTER_SCORE = 100
PROMISED_RULES = ("image-alt", "image-alt-poor", "form-label-missing")

FAILURES = []


def check(name, passed, detail=""):
    print("{:<4} {}{}".format("PASS" if passed else "FAIL", name,
                              "  - " + detail if detail else ""))
    if not passed:
        FAILURES.append(name)


with open(SAMPLE, encoding="utf-8") as handle:
    html = handle.read()

report = accessibility.analyze(html)
score = report["score"]
by_rule = {issue["rule"]: issue for issue in report["issues"]}
priority_rules = [issue["rule"] for issue in report["issues"][:5]]

check("before sample scores {}".format(EXPECTED_SCORE), score == EXPECTED_SCORE,
      "score {}".format(score))

for rule in PROMISED_RULES:
    issue = by_rule.get(rule)
    if issue is None:
        check("{} is reported".format(rule), False, "not among the findings")
        continue
    check("{} is a priority row".format(rule), rule in priority_rules,
          "priority rows: {}".format(", ".join(priority_rules)))

    fixed_html, applied = fixer.apply_fixes(html, rules=[rule])
    check("{} fixer changed the page".format(rule), applied.get(rule, 0) > 0,
          "{} fix(es) applied".format(applied.get(rule, 0)))

    rescanned = accessibility.analyze(fixed_html)
    check("{} re-scan lands on the promised score".format(rule),
          rescanned["score"] == issue["score_if_fixed"],
          "promised {}/100, got {}/100".format(issue["score_if_fixed"], rescanned["score"]))
    check("{} gain equals the printed points".format(rule),
          rescanned["score"] - score == issue["points"],
          "printed +{}, actual +{}".format(issue["points"], rescanned["score"] - score))

# One fix, three rules. "Form field has no accessible name" must quote the
# fix's real gain (64 -> 72, +8), not the +2 its own rule alone would be worth.
labels = by_rule.get("form-label-missing")
check("the label row quotes the fix's gain, not one rule's",
      labels is not None and labels["points"] == 8 and labels["score_if_fixed"] == 72,
      "+{} -> {}".format(labels["points"], labels["score_if_fixed"]) if labels else "row missing")
check("form-label-missing is priced for the rules its fix also repairs",
      labels is not None and len(labels.get("fix_also", [])) == 2,
      "also corrects: {}".format(labels.get("fix_also") if labels else "row missing"))
family = [by_rule[rule] for rule in ("form-label-missing", "form-label-placeholder-only",
                                     "form-label-title-only") if rule in by_rule]
check("every label row quotes that one gain",
      len(family) == 3 and len({row["points"] for row in family}) == 1,
      ", ".join("{} +{}".format(row["rule"], row["points"]) for row in family))

# The samples pass the layout checks on purpose, so widen the page to get real
# advisory findings to price.
overflowing = html.replace("</body>", '<div style="width:1400px;height:10px"></div></body>')
overflow_report = accessibility.analyze(overflowing)
advisory = [issue for issue in overflow_report["issues"] if issue["advisory"]]
check("overflowing page reports advisory rows", bool(advisory),
      ", ".join(issue["rule"] for issue in advisory) or "none reported")
for issue in advisory:
    check("advisory '{}' is worth 0 points".format(issue["rule"]),
          issue["points"] == 0 and issue["score_if_fixed"] == overflow_report["score"],
          "+{} points, score_if_fixed {}".format(issue["points"], issue["score_if_fixed"]))

# The clean sample is the "after" half of the demo. Pricing must never invent a
# row for it: no findings means nothing to quote, and the score stays 100.
with open(SAMPLE_AFTER, encoding="utf-8") as handle:
    after_html = handle.read()

after_report = accessibility.analyze(after_html)
check("after sample scores {}".format(EXPECTED_AFTER_SCORE),
      after_report["score"] == EXPECTED_AFTER_SCORE,
      "score {}".format(after_report["score"]))
check("after sample has no findings or advisories",
      after_report["issues"] == [],
      ", ".join(issue["rule"] for issue in after_report["issues"]) or "none")
quoted = sorted({key for issue in after_report["issues"]
                 for key in ("points", "score_if_fixed", "fix_also") if key in issue})
check("after sample quotes no points",
      not quoted,
      "priced keys present: {}".format(", ".join(quoted) or "none"))

print()
if FAILURES:
    print("{} check(s) failed: {}".format(len(FAILURES), ", ".join(FAILURES)))
    sys.exit(1)
print("All checks passed.")
