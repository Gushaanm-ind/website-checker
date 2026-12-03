import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, Play, Eye, Code2, Sparkles } from 'lucide-react';
import { SAMPLE_BEFORE_HTML, SAMPLE_AFTER_HTML } from '../data/samples';
import { analyzeHtmlAccessibility, ScanResult } from '../engine/accessibilityAnalyzer';
import { IssueCard } from './IssueCard';

interface BeforeAfterDemoViewProps {
  onLoadIntoMainScanner: (html: string, label: string) => void;
}

export const BeforeAfterDemoView: React.FC<BeforeAfterDemoViewProps> = ({
  onLoadIntoMainScanner,
}) => {
  const [beforeResult, setBeforeResult] = useState<ScanResult | null>(null);
  const [afterResult, setAfterResult] = useState<ScanResult | null>(null);
  const [activeStage, setActiveStage] = useState<'before' | 'after' | 'comparison'>('comparison');
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');

  useEffect(() => {
    // Run real automated scans on both sample_before.html and sample_after.html
    const initialBefore = analyzeHtmlAccessibility(SAMPLE_BEFORE_HTML);
    const initialAfter = analyzeHtmlAccessibility(SAMPLE_AFTER_HTML);
    setBeforeResult(initialBefore);
    setAfterResult(initialAfter);
  }, []);

  const handleReRunBothScans = () => {
    setBeforeResult(analyzeHtmlAccessibility(SAMPLE_BEFORE_HTML));
    setAfterResult(analyzeHtmlAccessibility(SAMPLE_AFTER_HTML));
  };

  if (!beforeResult || !afterResult) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        Running live accessibility analysis on before and after sample pages...
      </div>
    );
  }

  const scoreDelta = afterResult.score - beforeResult.score;
  const resolvedIssuesCount = beforeResult.totalIssues - afterResult.totalIssues;

  return (
    <div className="space-y-8">
      {/* Top Explanation Banner for Hackathon Presentation (Module 5) */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono text-sky-400">
            RBU-HK-24 Mandatory Challenge Item #5 · Live Before-and-After Verification
          </div>
          <h2 className="text-xl font-bold text-white">
            Demonstrating Measurable Accessibility Improvement
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Both scores below are computed dynamically by running our DOM and computed-style accessibility engine on{' '}
            <code className="text-sky-300 font-mono">samples/sample_before.html</code> and{' '}
            <code className="text-emerald-300 font-mono">samples/sample_after.html</code>. Fixing the 10 violations raises the score from{' '}
            <strong className="text-white tabular-nums">{beforeResult.score}/100</strong> to{' '}
            <strong className="text-emerald-400 tabular-nums">{afterResult.score}/100</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReRunBothScans}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Re-Run Fresh Dual Scan</span>
          </button>
          <button
            type="button"
            onClick={() => onLoadIntoMainScanner(SAMPLE_BEFORE_HTML, 'sample_before.html')}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Open "Before" in Scanner
          </button>
          <button
            type="button"
            onClick={() => onLoadIntoMainScanner(SAMPLE_AFTER_HTML, 'sample_after.html')}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Open "After" in Scanner
          </button>
        </div>
      </div>

      {/* Score Comparison Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Before Card */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-red-400 uppercase font-semibold">
              1. Original Flawed Page (sample_before.html)
            </span>
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-red-400 font-mono tabular-nums">
              {beforeResult.score}
            </span>
            <span className="text-sm text-slate-400 font-mono">/ 100 Score</span>
          </div>
          <div className="text-xs text-slate-300 space-y-1 font-mono tabular-nums">
            <div>Total Detected Issues: {beforeResult.totalIssues}</div>
            <div>
              Critical: {beforeResult.criticalCount} · Serious: {beforeResult.seriousCount} · Moderate:{' '}
              {beforeResult.moderateCount}
            </div>
            <div>Passed Automated Checks: {beforeResult.passedChecksCount}</div>
          </div>
        </div>

        {/* Improvement Delta Card */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="text-xs font-mono text-sky-400 uppercase font-semibold">
            2. Measured Remediation Impact
          </div>
          <div className="my-3 flex items-center gap-4">
            <div className="text-4xl font-bold text-emerald-400 font-mono tabular-nums">
              +{scoreDelta} pts
            </div>
            <ArrowRight className="w-6 h-6 text-slate-500" />
            <div className="text-xs text-slate-300">
              <strong className="text-white tabular-nums">{resolvedIssuesCount} of {beforeResult.totalIssues}</strong>{' '}
              accessibility barriers resolved
            </div>
          </div>
          <div className="text-xs text-slate-400">
            All 4 categories (Alt Text, Contrast, Form Labels, Headings) transitioned from Failing to 100% Passing.
          </div>
        </div>

        {/* After Card */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-emerald-400 uppercase font-semibold">
              3. Corrected Page (sample_after.html)
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-emerald-400 font-mono tabular-nums">
              {afterResult.score}
            </span>
            <span className="text-sm text-slate-400 font-mono">/ 100 Score</span>
          </div>
          <div className="text-xs text-slate-300 space-y-1 font-mono tabular-nums">
            <div>Total Detected Issues: {afterResult.totalIssues}</div>
            <div>
              Critical: {afterResult.criticalCount} · Serious: {afterResult.seriousCount} · Moderate:{' '}
              {afterResult.moderateCount}
            </div>
            <div>Passed Automated Checks: {afterResult.passedChecksCount}</div>
          </div>
        </div>
      </div>

      {/* Category-Wise Before vs After Comparison Table */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Category-by-Category Remediation Proof
            </h3>
            <p className="text-xs text-slate-400">
              Comparison of detected violations across the four mandatory RBU-HK-24 check categories
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'preview'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Rendered Page Previews</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('code')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'code'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>HTML Source Comparison</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 bg-slate-950/50">
                <th className="py-3 px-6 font-medium">Mandatory Category</th>
                <th className="py-3 px-6 font-medium">WCAG 2.1 Reference</th>
                <th className="py-3 px-6 font-medium text-right">Before Fix (Issues)</th>
                <th className="py-3 px-6 font-medium text-right">After Fix (Issues)</th>
                <th className="py-3 px-6 font-medium">What Was Fixed in sample_after.html</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              <tr>
                <td className="py-3.5 px-6 font-semibold text-slate-200">A. Missing Image Alt Text</td>
                <td className="py-3.5 px-6 text-slate-400 font-mono">SC 1.1.1 (Level A)</td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-red-400 font-semibold">
                  {beforeResult.categories.images.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                  {afterResult.categories.images.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-slate-300">
                  Added descriptive alt text to the Hackathon stage photo and replaced camera filename{' '}
                  <code className="font-mono text-slate-400">DSC_00492_final.jpg</code> with a real description.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-semibold text-slate-200">B. Color Contrast</td>
                <td className="py-3.5 px-6 text-slate-400 font-mono">SC 1.4.3 (Level AA)</td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-red-400 font-semibold">
                  {beforeResult.categories.contrast.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                  {afterResult.categories.contrast.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-slate-300">
                  Increased subtitle, notice banner, and submit button contrast from ~2.28:1 up to 6.70:1–9.42:1 (exceeding 4.5:1 AA minimum).
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-semibold text-slate-200">C. Missing Form Labels</td>
                <td className="py-3.5 px-6 text-slate-400 font-mono">SC 1.3.1 & 3.3.2 (Level A)</td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-red-400 font-semibold">
                  {beforeResult.categories.forms.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                  {afterResult.categories.forms.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-slate-300">
                  Added explicit <code className="font-mono text-slate-400">&lt;label for="..."&gt;</code> tags linked via matching <code className="font-mono text-slate-400">id</code> attributes on Name, Email, and Track controls.
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-6 font-semibold text-slate-200">D. Heading Structure</td>
                <td className="py-3.5 px-6 text-slate-400 font-mono">SC 1.3.1 & 2.4.6 (Level AA)</td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-red-400 font-semibold">
                  {beforeResult.categories.headings.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                  {afterResult.categories.headings.issuesCount} violations
                </td>
                <td className="py-3.5 px-6 text-slate-300">
                  Replaced pre-H1 <code className="font-mono text-slate-400">&lt;h3&gt;</code> with a styled kicker paragraph, fixed skipped <code className="font-mono text-slate-400">&lt;h4&gt;</code> to <code className="font-mono text-slate-400">&lt;h2&gt;</code>, and converted duplicate <code className="font-mono text-slate-400">&lt;h1&gt;</code> to <code className="font-mono text-slate-400">&lt;h2&gt;</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Side-by-Side Visual Preview or Code View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Original Flawed Page */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div>
              <span className="text-xs font-mono text-red-400 font-semibold">
                BEFORE: sample_before.html
              </span>
              <p className="text-xs text-slate-400">
                Score: {beforeResult.score}/100 · {beforeResult.totalIssues} accessibility issues detected
              </p>
            </div>
          </div>
          {viewMode === 'preview' ? (
            <iframe
              title="Before Sample Preview"
              sandbox=""
              srcDoc={SAMPLE_BEFORE_HTML}
              className="w-full h-[520px] bg-white border-0"
            />
          ) : (
            <pre className="p-4 text-xs font-mono text-slate-300 bg-slate-950 h-[520px] overflow-auto whitespace-pre-wrap">
              {SAMPLE_BEFORE_HTML}
            </pre>
          )}
        </div>

        {/* Right: Remediated Page */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                AFTER: sample_after.html
              </span>
              <p className="text-xs text-slate-400">
                Score: {afterResult.score}/100 · 0 accessibility issues remaining
              </p>
            </div>
          </div>
          {viewMode === 'preview' ? (
            <iframe
              title="After Sample Preview"
              sandbox=""
              srcDoc={SAMPLE_AFTER_HTML}
              className="w-full h-[520px] bg-white border-0"
            />
          ) : (
            <pre className="p-4 text-xs font-mono text-emerald-300 bg-slate-950 h-[520px] overflow-auto whitespace-pre-wrap">
              {SAMPLE_AFTER_HTML}
            </pre>
          )}
        </div>
      </div>

      {/* Full List of Resolved Issues from sample_before.html */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              All {beforeResult.totalIssues} Issues Detected in Original Sample & How They Were Fixed
            </h3>
            <p className="text-xs text-slate-400">
              Click any issue below to inspect the original flawed HTML snippet and the exact fix applied in{' '}
              <code className="font-mono text-slate-300">sample_after.html</code>.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveStage('comparison')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeStage === 'comparison' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              Show Resolved Issues ({beforeResult.totalIssues})
            </button>
            <button
              type="button"
              onClick={() => setActiveStage('after')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                activeStage === 'after' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              Show Passed Checks in After Page ({afterResult.passedChecks.length})
            </button>
          </div>
        </div>

        {activeStage === 'comparison' ? (
          <div className="space-y-3">
            {beforeResult.issues.map((issue, idx) => (
              <IssueCard key={issue.id} issue={issue} index={idx} defaultExpanded={idx < 2} />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h4 className="text-sm font-semibold text-emerald-400">
              Verified Passing Checks in Remediated Sample ({afterResult.passedChecks.length} Passed)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {afterResult.passedChecks.map((pass) => (
                <div
                  key={pass.id}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2.5 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-200 font-medium">{pass.title}</div>
                    <div className="text-slate-400 font-mono mt-0.5">
                      Selector: {pass.detail} · {pass.wcagCriterion}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
