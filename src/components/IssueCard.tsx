import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check, Wrench } from 'lucide-react';
import { AccessibilityIssue } from '../engine/accessibilityAnalyzer';

interface IssueCardProps {
  issue: AccessibilityIssue;
  index: number;
  defaultExpanded?: boolean;
  onApplyFix?: (issue: AccessibilityIssue) => void;
}

const SEVERITY_TEXT_COLORS: Record<AccessibilityIssue['severity'], string> = {
  critical: 'text-red-400',
  serious: 'text-amber-400',
  moderate: 'text-yellow-300',
  minor: 'text-sky-400',
};

const CATEGORY_LABELS: Record<AccessibilityIssue['category'], string> = {
  images: 'Image Alt Text',
  contrast: 'Color Contrast',
  forms: 'Form Labels',
  headings: 'Heading Structure',
};

export const IssueCard: React.FC<IssueCardProps> = ({
  issue,
  index,
  defaultExpanded = false,
  onApplyFix,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const handleCopyFix = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(issue.correctedSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="border border-slate-800 bg-slate-900/70 rounded-lg transition-colors">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-5 py-4 flex items-start justify-between gap-4 hover:bg-slate-800/40 transition-colors rounded-lg"
      >
        <div className="space-y-1.5 min-w-0 flex-1">
          {/* Unboxed clean metadata line with typographic separators */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span className="text-slate-500">#{String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold uppercase ${SEVERITY_TEXT_COLORS[issue.severity]}`}>
              {issue.severity}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-300 font-sans font-medium">
              {CATEGORY_LABELS[issue.category]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400">Element: {issue.elementTag}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400 truncate max-w-xs" title={issue.selector}>
              Selector: {issue.selector}
            </span>
          </div>

          <h4 className="text-base font-semibold text-slate-100 leading-snug">
            {issue.title}
          </h4>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-1 text-slate-400">
          <span className="text-xs font-medium hidden sm:inline">
            {expanded ? 'Hide details' : 'View fix'}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 space-y-4 text-sm">
          {/* Metadata row: Selector & WCAG Criterion */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <p className="text-xs text-slate-400 mb-1">Affected Element & Selector Location</p>
              <p className="font-mono text-xs text-slate-200 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                {issue.elementTag} — <span className="text-sky-400">{issue.selector}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1">Relevant WCAG 2.1 Criterion</p>
              <p className="text-xs text-slate-200 bg-slate-950 px-3 py-2 rounded border border-slate-800">
                {issue.wcagCriterion} (Level {issue.wcagLevel})
              </p>
            </div>
          </div>

          {/* Contrast Ratio Visual Swatches if Category === contrast */}
          {issue.contrastDetails && (
            <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded border border-slate-700 shrink-0"
                    style={{ backgroundColor: issue.contrastDetails.foregroundHex }}
                    title={`Foreground: ${issue.contrastDetails.foregroundHex}`}
                  />
                  <div>
                    <div className="text-xs text-slate-400">Text Color</div>
                    <div className="text-xs font-mono text-slate-200 tabular-nums">
                      {issue.contrastDetails.foregroundHex}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded border border-slate-700 shrink-0"
                    style={{ backgroundColor: issue.contrastDetails.backgroundHex }}
                    title={`Background: ${issue.contrastDetails.backgroundHex}`}
                  />
                  <div>
                    <div className="text-xs text-slate-400">Background</div>
                    <div className="text-xs font-mono text-slate-200 tabular-nums">
                      {issue.contrastDetails.backgroundHex}
                    </div>
                  </div>
                </div>

                <div
                  className="px-3 py-1.5 rounded border border-slate-700 text-xs font-medium"
                  style={{
                    backgroundColor: issue.contrastDetails.backgroundHex,
                    color: issue.contrastDetails.foregroundHex,
                  }}
                >
                  Sample Text ({issue.contrastDetails.fontSizePx}px)
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-400 block font-sans">Measured Ratio</span>
                  <span className="text-red-400 font-semibold">
                    {issue.contrastDetails.contrastRatio}:1 (Fails)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-sans">WCAG AA Minimum</span>
                  <span className="text-emerald-400 font-semibold">
                    {issue.contrastDetails.requiredRatio}:1 ({issue.contrastDetails.isLargeText ? 'Large' : 'Normal'})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-sans">Suggested Color</span>
                  <span className="text-sky-400 font-semibold">
                    {issue.contrastDetails.suggestedForegroundHex}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Why it is an accessibility problem & Suggested correction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
              <p className="text-xs font-semibold text-slate-300 mb-1">
                Why This Is an Accessibility Problem
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{issue.whyItMatters}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/80">
              <p className="text-xs font-semibold text-emerald-400 mb-1">
                Suggested Correction
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{issue.suggestion}</p>
            </div>
          </div>

          {/* Code comparison: Original HTML vs Corrected HTML */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-red-400">
                  Original HTML Snippet (Problematic)
                </span>
              </div>
              <pre className="p-3 rounded-lg bg-slate-950 border border-red-950/60 text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap break-all">
                {issue.originalSnippet}
              </pre>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-emerald-400">
                  Corrected HTML Example (Accessible)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyFix}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy HTML</span>
                      </>
                    )}
                  </button>
                  {onApplyFix && (
                    <button
                      type="button"
                      onClick={() => onApplyFix(issue)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded transition-colors whitespace-nowrap shrink-0"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Apply Fix to Editor</span>
                    </button>
                  )}
                </div>
              </div>
              <pre className="p-3 rounded-lg bg-slate-950 border border-emerald-950/70 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap break-all">
                {issue.correctedSnippet}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
