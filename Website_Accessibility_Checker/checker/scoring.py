"""Accessibility score and prioritisation.

The score is deliberately simple and explainable in a viva:

    rule score    = 100 * (applicable - failed) / applicable
    category score = average of the scores of the rules measured in that category
    overall score  = weighted average of the category scores

Weights: images 25, colour contrast 25, forms 20, headings 15, document
semantics 15. A category with nothing to check (no images on the page, for
example) is left out of the weighted average and listed as not applicable, so an
empty page cannot win points for checks that never ran.
"""

from .suggestions import CATEGORIES, CATEGORY_LABELS, CATEGORY_WEIGHTS, RULES, severity_meta


def _rule_score(metric):
    applicable = metric["applicable"]
    passed = max(applicable - metric["failed"], 0)
    return round(100.0 * passed / applicable, 1)


def _measured(metrics, catalogue, rules_by_category, category_key):
    """Yield (rule id, metric) for the rules that count towards a category.

    The one place that decides which rules are measured: rules with nothing to
    test, and advisory rules outside the formula, are skipped here so every
    caller scores exactly the same set.
    """
    for rule_id in rules_by_category.get(category_key, []):
        metric = metrics.get(rule_id)
        if not metric or metric["applicable"] <= 0:
            continue
        if not (catalogue.get(rule_id) or {}).get("scored", True):
            # Advisory rules (the narrow-viewport layout checks) depend on the
            # viewport used to render the page, so they are reported and
            # prioritised but left out of the weighted score.
            continue
        yield rule_id, metric


def _overall_score(metrics, catalogue, rules_by_category):
    """The weighted total for a set of metrics.

    The one formula behind both numbers on a row: called with the page's own
    metrics for the score, and with a projected set for what the page would
    score after a fix, so the difference is a measurement of that fix.
    """
    weighted_total = 0.0
    weight_sum = 0.0

    for category in CATEGORIES:
        key = category["key"]
        rule_scores = []
        for _rule_id, metric in _measured(metrics, catalogue, rules_by_category, key):
            rule_scores.append(_rule_score(metric))

        if rule_scores:
            category_score = round(sum(rule_scores) / len(rule_scores), 1)
            weighted_total += category_score * CATEGORY_WEIGHTS[key]
            weight_sum += CATEGORY_WEIGHTS[key]

    if not weight_sum:
        return 0
    return max(0, min(100, int(round(weighted_total / weight_sum))))


def _with_rule_fixed(metrics, rule_id):
    """The same metrics with one rule's failures cleared, all else unchanged."""
    projected = dict(metrics)
    metric = projected.get(rule_id)
    if metric:
        projected[rule_id] = {"applicable": metric["applicable"], "failed": 0}
    return projected


def build(metrics, issues, extra_rules=None, project_fix=None, fixable=None):
    """Return category scores, the overall score and the prioritised issue list.

    ``metrics`` maps rule id -> {applicable, failed}.
    ``issues`` is the grouped issue list built by accessibility.analyze().
    ``project_fix`` takes a rule id and returns the metrics the page would have
    after that rule's fix, so a fix that repairs several related rules (or
    removes their elements from the applicable set) is priced for all of it.
    Return None when the fixer changed nothing on this page.
    ``fixable`` is the set of rules with an auto-fix. Those are priced by what
    their fix does; every other rule is priced as if it alone were corrected.
    """
    extra_rules = extra_rules or {}
    failing = {rule for rule, metric in metrics.items() if metric["failed"] > 0}
    catalogue = dict(RULES)
    catalogue.update(extra_rules)

    rules_by_category = {}
    for rule_id, meta in catalogue.items():
        rules_by_category.setdefault(meta["category"], []).append(rule_id)

    categories = []
    checks_run = 0
    checks_passed = 0
    applicable_elements = 0
    failed_elements = 0

    for category in CATEGORIES:
        key = category["key"]
        rule_scores = []
        measured_rules = 0
        category_applicable = 0
        category_failed = 0

        for rule_id, metric in _measured(metrics, catalogue, rules_by_category, key):
            score = _rule_score(metric)
            measured_rules += 1
            checks_run += 1
            category_applicable += metric["applicable"]
            category_failed += metric["failed"]
            applicable_elements += metric["applicable"]
            failed_elements += metric["failed"]
            rule_scores.append(score)
            if metric["failed"] == 0:
                checks_passed += 1

        category_score = round(sum(rule_scores) / len(rule_scores), 1) if measured_rules else None

        categories.append({
            "key": key,
            "label": CATEGORY_LABELS[key],
            "weight": CATEGORY_WEIGHTS[key],
            "score": category_score,
            "rules": measured_rules,
            "applicable": category_applicable,
            "failed": category_failed,
            "issues": sum(1 for issue in issues if issue["category"] == key),
        })

    score = _overall_score(metrics, catalogue, rules_by_category)

    severity_counts = {"critical": 0, "serious": 0, "moderate": 0, "minor": 0}
    for issue in issues:
        severity_counts[issue["severity"]] = severity_counts.get(issue["severity"], 0) + issue["count"]

    issues_sorted = sorted(
        issues,
        key=lambda item: (
            -severity_meta(item["severity"])["rank"],
            -item["count"],
            item["title"],
        ),
    )

    # Priority score: how much fixing this rule would buy, in severity units.
    for index, issue in enumerate(issues_sorted, start=1):
        issue["priority"] = index
        issue["impact"] = severity_meta(issue["severity"])["weight"] * issue["count"]
        # Real points, not an estimate: score the page as it would be after this
        # fix and subtract. A projection covers everything the fix clears - the
        # form-label fix repairs three label rules and makes two of them stop
        # applying at all - so the number is what the fixer actually buys.
        # Advisory rules are absent from the formula, so they come out at 0.
        projected = project_fix(issue["rule"]) if project_fix else None
        if projected is None:
            if fixable and issue["rule"] in fixable:
                # The fixer exists but changed nothing here, so ticking this row
                # would not move the score. Quoting a hypothetical hand-fix gain
                # instead would promise points the button does not deliver.
                projected = metrics
            else:
                # No fixer to run: price the rule on its own, all else unchanged.
                projected = _with_rule_fixed(metrics, issue["rule"])
        fixed_score = _overall_score(projected, catalogue, rules_by_category)
        still_failing = {rule for rule, metric in projected.items() if metric["failed"] > 0}
        issue["score_if_fixed"] = fixed_score
        issue["points"] = max(fixed_score - score, 0)
        # Rules this fix also clears, so the report can say so.
        issue["fix_also"] = [
            catalogue[rule]["title"] for rule in sorted(failing - still_failing)
            if rule != issue["rule"] and rule in catalogue
        ]

    return {
        "score": score,
        "grade": grade(score),
        "categories": categories,
        "severity_counts": severity_counts,
        "checks_run": checks_run,
        "checks_passed": checks_passed,
        "issue_rules": len(issues_sorted),
        "issue_elements": sum(issue["count"] for issue in issues_sorted),
        "applicable_elements": applicable_elements,
        "failed_elements": failed_elements,
        "issues": issues_sorted,
    }


def grade(score):
    if score >= 90:
        return {"label": "Good", "tone": "good", "note": "Only minor automated findings remain."}
    if score >= 75:
        return {"label": "Needs work", "tone": "fair", "note": "Several barriers would affect real users."}
    if score >= 50:
        return {"label": "Poor", "tone": "poor", "note": "Key content is unreachable for some users."}
    return {"label": "Critical", "tone": "bad", "note": "Major sections are unusable with assistive technology."}
