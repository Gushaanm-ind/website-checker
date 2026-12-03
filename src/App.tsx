/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Eye,
  RotateCcw,
  Wrench,
  BookOpen,
  Info,
  Search,
} from 'lucide-react';
import {
  SAMPLE_BEFORE_HTML,
  SAMPLE_AFTER_HTML,
  SAMPLE_PRESETS,
} from './data/samples';
import {
  analyzeHtmlAccessibility,
  applyFixToHtmlSource,
  AccessibilityIssue,
  IssueCategory,
  IssueSeverity,
  ScanResult,
} from './engine/accessibilityAnalyzer';
import { IssueCard } from './components/IssueCard';
import { BeforeAfterDemoView } from './components/BeforeAfterDemoView';
import { ProjectGuideAndGithubView } from './components/ProjectGuideAndGithubView';

type ActiveSection = 'scanner' | 'issues' | 'demo' | 'guide';

const MAX_UPLOAD_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB limit

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('scanner');
  const [htmlInput, setHtmlInput] = useState<string>(SAMPLE_BEFORE_HTML);
  const [originalSubmittedHtml, setOriginalSubmittedHtml] = useState<string>(SAMPLE_BEFORE_HTML);
  const [loadedSourceLabel, setLoadedSourceLabel] = useState<string>('samples/sample_before.html');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Filters for Detailed Issues section
  const [categoryFilter, setCategoryFilter] = useState<'all' | IssueCategory>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | IssueSeverity>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFormulaModal, setShowFormulaModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const initialScan = analyzeHtmlAccessibility(SAMPLE_BEFORE_HTML);
    setScanResult(initialScan);
  }, []);

  const triggerToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleRunScan = (customHtml?: string) => {
    const targetHtml = customHtml !== undefined ? customHtml : htmlInput;
    setErrorMessage(null);

    if (!targetHtml || !targetHtml.trim()) {
      setErrorMessage(
        'HTML input is empty. Please paste HTML code, upload a valid .html file, or load a sample page before scanning.'
      );
      return;
    }

    if (targetHtml.length > 500_000) {
      setErrorMessage('Submitted HTML exceeds the 500,000 character safety limit.');
      return;
    }

    const result = analyzeHtmlAccessibility(targetHtml);
    setScanResult(result);
    triggerToast(`Scan complete: Score ${result.score}/100 (${result.totalIssues} issues detected)`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'html' && ext !== 'htm') {
      setErrorMessage(
        `Invalid file format "${file.name}". Only .html and .htm files are accepted.`
      );
      e.target.value = '';
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setErrorMessage(
        `File "${file.name}" exceeds the 2 MB maximum file size limit.`
      );
      e.target.value = '';
      return;
    }

    if (file.size === 0) {
      setErrorMessage(`File "${file.name}" is empty (0 bytes).`);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || '');
      if (!content.trim()) {
        setErrorMessage(`File "${file.name}" contains only whitespace.`);
        return;
      }
      setHtmlInput(content);
      setOriginalSubmittedHtml(content);
      setLoadedSourceLabel(`Uploaded: ${file.name}`);
      handleRunScan(content);
    };
    reader.onerror = () => {
      setErrorMessage(`Failed to read file "${file.name}".`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSamplePreset = (presetHtml: string, label: string) => {
    setErrorMessage(null);
    setHtmlInput(presetHtml);
    setOriginalSubmittedHtml(presetHtml);
    setLoadedSourceLabel(label);
    setActiveSection('scanner');
    handleRunScan(presetHtml);
  };

  const handleRestoreOriginalHtml = () => {
    setErrorMessage(null);
    setHtmlInput(originalSubmittedHtml);
    handleRunScan(originalSubmittedHtml);
    triggerToast('Restored original preserved HTML');
  };

  const handleApplySingleFix = (issue: AccessibilityIssue) => {
    const updatedHtml = applyFixToHtmlSource(htmlInput, issue);
    if (updatedHtml === htmlInput) {
      // If exact snippet match wasn't found because user edited code, still notify clearly
      triggerToast('Copied corrected snippet to clipboard (manual edit detected in source)');
      navigator.clipboard.writeText(issue.correctedSnippet);
      return;
    }
    setHtmlInput(updatedHtml);
    handleRunScan(updatedHtml);
  };

  const filteredIssues = (scanResult?.issues || []).filter((issue) => {
    if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.selector.toLowerCase().includes(q) ||
        issue.wcagCriterion.toLowerCase().includes(q) ||
        issue.whyItMatters.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Sanitize HTML for live visual preview (strip <script> tags so arbitrary uploaded scripts never run)
  const sanitizedPreviewHtml = htmlInput.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ''
  );

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 (Wordmark — 4 Nav Links — 1 Primary Action) */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800/90 bg-slate-950/90 sticky top-0 z-30 backdrop-blur">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#scanner"
          onClick={(e) => {
            e.preventDefault();
            setActiveSection('scanner');
          }}
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Website Accessibility Checker
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-400 overflow-x-auto">
          <a
            href="#scanner"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('scanner');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'scanner'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            Scanner & Dashboard
          </a>
          <a
            href="#issues"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('issues');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'issues'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            Detailed Issues ({scanResult?.totalIssues ?? 0})
          </a>
          <a
            href="#demo"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('demo');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'demo'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            Before & After Demo
          </a>
          <a
            href="#guide"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('guide');
            }}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'guide'
                ? 'text-white border-sky-400'
                : 'border-transparent hover:text-slate-200'
            }`}
          >
            Project Guide & GitHub
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleRunScan()}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Run Accessibility Scan
          </button>
        </div>
      </header>

      {/* Main Content Container (1440px desktop baseline) */}
      <main className="max-w-[1360px] w-full mx-auto px-6 py-8 flex-1 space-y-8">
        {/* Intro Strip with Quick Navigation to the Simple Language Project Guide */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div className="space-y-1">
            <div className="text-xs text-slate-400 font-mono">
              Rayat Bahra University × Sunstone Hackathon · Problem Statement RBU-HK-24 · Open Innovation
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Automated Web Accessibility Analyzer & Remediation Guide
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveSection('guide')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Why It Is Made, How to Use & GitHub Private Repo Guide</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('demo')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-sky-300 bg-sky-950/60 hover:bg-sky-900/60 border border-sky-800/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Before-and-After Score Rise (20 → 100)</span>
            </button>
          </div>
        </div>

        {/* Toast notification if present */}
        {statusToast && (
          <div className="px-4 py-2.5 rounded-lg bg-sky-950/90 border border-sky-800 text-xs text-sky-200 flex items-center justify-between">
            <span>{statusToast}</span>
            <button
              type="button"
              onClick={() => setStatusToast(null)}
              className="text-sky-400 hover:text-white text-xs font-mono ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error banner if file validation or empty HTML fails */}
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-start gap-3"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-semibold text-red-300 mb-0.5">Input Validation Error</div>
              <div>{errorMessage}</div>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-red-300 hover:text-white font-mono"
            >
              Close
            </button>
          </div>
        )}

        {/* ===================================================================== */}
        {/* VIEW 1: SCANNER, LIVE PREVIEW & RESULTS DASHBOARD                     */}
        {/* ===================================================================== */}
        {activeSection === 'scanner' && (
          <div className="space-y-8">
            {/* Module 1: HTML Input Toolbar */}
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    1. Load Page HTML (Paste Code, Upload .html File, or Load Sample)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Active source: <span className="font-mono text-sky-400">{loadedSourceLabel}</span> ·{' '}
                    <span className="font-mono tabular-nums">{htmlInput.length.toLocaleString()}</span> characters
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Hidden file input accepting only .html / .htm */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".html,.htm,text/html"
                    onChange={handleFileUpload}
                    className="hidden"
                    aria-label="Upload HTML file"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload HTML File</span>
                  </button>

                  {SAMPLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleLoadSamplePreset(preset.html, preset.name)}
                      className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      title={preset.description}
                    >
                      Load: {preset.id === 'before' ? 'Flawed Sample' : preset.id === 'after' ? 'Fixed Sample (100/100)' : 'E-Commerce Sample'}
                    </button>
                  ))}

                  {htmlInput !== originalSubmittedHtml && (
                    <button
                      type="button"
                      onClick={handleRestoreOriginalHtml}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-300 bg-amber-950/50 hover:bg-amber-900/50 border border-amber-800/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Original HTML</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRunScan()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Scan</span>
                  </button>
                </div>
              </div>

              {/* Split Pane: Left = HTML Code Editor, Right = Live Sandboxed Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                {/* Left Column: HTML Code Editor */}
                <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 bg-slate-900/60">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                      <FileCode className="w-3.5 h-3.5 text-sky-400" />
                      <span>HTML Source Editor</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setHtmlInput('');
                        setErrorMessage(null);
                      }}
                      className="text-xs text-slate-400 hover:text-slate-200"
                    >
                      Clear Editor
                    </button>
                  </div>
                  <label htmlFor="html-source-editor" className="sr-only">
                    HTML Code Editor
                  </label>
                  <textarea
                    id="html-source-editor"
                    value={htmlInput}
                    onChange={(e) => setHtmlInput(e.target.value)}
                    spellCheck={false}
                    placeholder="Paste your <!DOCTYPE html> or HTML snippet here..."
                    className="w-full h-[380px] p-4 bg-slate-950 text-xs font-mono text-slate-200 focus:outline-none resize-y leading-relaxed"
                  />
                </div>

                {/* Right Column: Sandboxed Live Webpage Preview */}
                <div className="flex flex-col rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 bg-slate-900/60">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Live Sandboxed Page Preview (Scripts Disabled for Security)</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">sandbox=""</span>
                  </div>
                  <iframe
                    title="Submitted HTML Page Preview"
                    sandbox=""
                    srcDoc={sanitizedPreviewHtml}
                    className="w-full h-[380px] bg-white border-0"
                  />
                </div>
              </div>
            </div>

            {/* Malformed HTML Warning if triggered */}
            {scanResult?.isMalformedWarning && (
              <div className="p-4 rounded-xl bg-amber-950/70 border border-amber-800/80 text-amber-200 text-xs flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{scanResult.isMalformedWarning}</span>
              </div>
            )}

            {/* Module 4: Results Dashboard */}
            {scanResult && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      2. Accessibility Results Dashboard & Prioritized Breakdown
                    </h2>
                    <p className="text-xs text-slate-400">
                      Last analyzed at <span className="font-mono">{scanResult.timestamp}</span> ·{' '}
                      <span>{scanResult.gradeLabel}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowFormulaModal(!showFormulaModal)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Info className="w-3.5 h-3.5 text-sky-400" />
                      <span>{showFormulaModal ? 'Hide Scoring Formula' : 'How Is the Score Calculated?'}</span>
                    </button>
                    {scanResult.totalIssues > 0 && loadedSourceLabel.includes('Before') && (
                      <button
                        type="button"
                        onClick={() =>
                          handleLoadSamplePreset(
                            SAMPLE_AFTER_HTML,
                            'RBU-HK-24 Remediated Sample (After Fix)'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Apply All Sample Fixes & Watch Score Rise to 100</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Transparent Scoring Formula Panel */}
                {showFormulaModal && (
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white">
                        Transparent Accessibility Scoring Formula (0–100 Scale)
                      </h3>
                      <span className="font-mono text-sky-400">
                        Score = max(0, 100 - (12×Critical + 7×Serious + 4×Moderate + 2×Minor))
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">
                      Every page starts at a base score of <strong className="text-white">100</strong>. Point deductions are weighted by the severity of each detected accessibility barrier:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono tabular-nums pt-1">
                      <div className="p-3 rounded bg-slate-950 border border-slate-800">
                        <div className="text-slate-400">Base Score</div>
                        <div className="text-base font-bold text-white mt-0.5">100</div>
                      </div>
                      <div className="p-3 rounded bg-slate-950 border border-slate-800">
                        <div className="text-red-400">Critical (-12 each)</div>
                        <div className="text-base font-bold text-red-400 mt-0.5">
                          {scanResult.formulaBreakdown.criticalCount} × 12 = -{scanResult.formulaBreakdown.criticalDeduction}
                        </div>
                      </div>
                      <div className="p-3 rounded bg-slate-950 border border-slate-800">
                        <div className="text-amber-400">Serious (-7 each)</div>
                        <div className="text-base font-bold text-amber-400 mt-0.5">
                          {scanResult.formulaBreakdown.seriousCount} × 7 = -{scanResult.formulaBreakdown.seriousDeduction}
                        </div>
                      </div>
                      <div className="p-3 rounded bg-slate-950 border border-slate-800">
                        <div className="text-yellow-300">Moderate (-4 each)</div>
                        <div className="text-base font-bold text-yellow-300 mt-0.5">
                          {scanResult.formulaBreakdown.moderateCount} × 4 = -{scanResult.formulaBreakdown.moderateDeduction}
                        </div>
                      </div>
                      <div className="p-3 rounded bg-slate-950 border border-slate-800">
                        <div className="text-emerald-400">Final Computed Score</div>
                        <div className="text-base font-bold text-emerald-400 mt-0.5">
                          {scanResult.formulaBreakdown.finalScore} / 100
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-400 pt-1">
                      <strong>Important Distinction:</strong> {scanResult.limitationsNote[0]}
                    </p>
                  </div>
                )}

                {/* 4-Column Primary KPI Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {/* Overall Score */}
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div className="text-xs text-slate-400 font-medium">
                      Overall Accessibility Score
                    </div>
                    <div className="my-2 flex items-baseline gap-2">
                      <span
                        className={`text-4xl font-bold font-mono tabular-nums ${
                          scanResult.score >= 90
                            ? 'text-emerald-400'
                            : scanResult.score >= 60
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {scanResult.score}
                      </span>
                      <span className="text-sm text-slate-400 font-mono">/ 100</span>
                    </div>
                    <div className="text-xs text-slate-400">
                      {scanResult.gradeLabel}
                    </div>
                  </div>

                  {/* Total Detected Issues */}
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div className="text-xs text-slate-400 font-medium">
                      Total Detected Issues
                    </div>
                    <div className="my-2 flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-white font-mono tabular-nums">
                        {scanResult.totalIssues}
                      </span>
                      <span className="text-xs text-slate-400">violations found</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono tabular-nums">
                      Sorted by priority (Critical → Minor)
                    </div>
                  </div>

                  {/* Critical & Serious Issues */}
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div className="text-xs text-slate-400 font-medium">
                      Severity Breakdown
                    </div>
                    <div className="my-2 space-y-1 text-xs font-mono tabular-nums">
                      <div className="flex items-center justify-between">
                        <span className="text-red-400 font-semibold">Critical & Serious (Fix First):</span>
                        <span className="text-white font-bold text-base">
                          {scanResult.criticalCount + scanResult.seriousCount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-yellow-300">Moderate & Minor:</span>
                        <span className="text-slate-200 font-bold text-base">
                          {scanResult.moderateCount + scanResult.minorCount}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400 font-mono tabular-nums">
                      Critical: {scanResult.criticalCount} · Serious: {scanResult.seriousCount} · Moderate: {scanResult.moderateCount}
                    </div>
                  </div>

                  {/* Passed Automated Checks */}
                  <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div className="text-xs text-slate-400 font-medium">
                      Passed Automated Checks
                    </div>
                    <div className="my-2 flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-emerald-400 font-mono tabular-nums">
                        {scanResult.passedChecksCount}
                      </span>
                      <span className="text-xs text-slate-400">elements verified</span>
                    </div>
                    <div className="text-xs text-slate-400">
                      Complies with automated WCAG 2.1 rules
                    </div>
                  </div>
                </div>

                {/* Category-Wise Results + Document Heading Structure Outline */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left 7 cols: Category-wise statistics */}
                  <div className="lg:col-span-7 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-800">
                      <h3 className="text-sm font-bold text-white">
                        Category-Wise Accessibility Results (4 Mandatory RBU-HK-24 Checks)
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-800/70 text-xs">
                      {(Object.keys(scanResult.categories) as IssueCategory[]).map((catKey) => {
                        const cat = scanResult.categories[catKey];
                        return (
                          <div
                            key={cat.category}
                            className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
                          >
                            <div>
                              <div className="font-semibold text-slate-100 text-sm">
                                {cat.label}
                              </div>
                              <div className="text-slate-400 font-mono tabular-nums mt-0.5">
                                Checked: {cat.totalChecked} · Passed: {cat.passedCount} · Violations: {cat.issuesCount}
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {cat.issuesCount === 0 ? (
                                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Passed</span>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCategoryFilter(cat.category);
                                    setActiveSection('issues');
                                  }}
                                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-red-400 font-mono tabular-nums font-semibold transition-colors whitespace-nowrap shrink-0"
                                >
                                  {cat.issuesCount} {cat.issuesCount === 1 ? 'Issue' : 'Issues'} →
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right 5 cols: Document Heading Hierarchy Tree */}
                  <div className="lg:col-span-5 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col">
                    <div className="px-5 py-4 border-b border-slate-800">
                      <h3 className="text-sm font-bold text-white">
                        Detected Heading Hierarchy Outline (&lt;h1&gt;–&lt;h6&gt;)
                      </h3>
                    </div>
                    <div className="p-5 flex-1 space-y-2 text-xs overflow-y-auto max-h-[260px]">
                      {scanResult.headingOutline.length === 0 ? (
                        <div className="text-red-400 font-mono">
                          No headings (&lt;h1&gt;–&lt;h6&gt;) detected in the document.
                        </div>
                      ) : (
                        scanResult.headingOutline.map((node, i) => (
                          <div
                            key={`${node.selector}-${i}`}
                            style={{ paddingLeft: `${(node.level - 1) * 14}px` }}
                            className="flex items-start gap-2 font-mono"
                          >
                            <span
                              className={`uppercase font-bold ${
                                node.hasIssue ? 'text-red-400' : 'text-sky-400'
                              }`}
                            >
                              &lt;{node.tag}&gt;
                            </span>
                            <div className="flex-1 min-w-0">
                              <span className="text-slate-200 font-sans">{node.text}</span>
                              {node.issueNote && (
                                <span className="block text-[11px] text-red-400 font-sans">
                                  Violation: {node.issueNote}
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Prioritized Issues List directly on Dashboard */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-white">
                        3. Prioritized Issues & Actionable HTML Fix Suggestions ({scanResult.totalIssues})
                      </h3>
                      <p className="text-xs text-slate-400">
                        Issues are ordered from highest severity to lowest. Click any item to inspect the affected element, WCAG criterion, and apply its corrected HTML snippet.
                      </p>
                    </div>

                    {/* Interactive Filter Controls (Functional Buttons) */}
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
                      {(
                        [
                          { id: 'all', label: `All (${scanResult.totalIssues})` },
                          { id: 'images', label: `Images (${scanResult.categories.images.issuesCount})` },
                          { id: 'contrast', label: `Contrast (${scanResult.categories.contrast.issuesCount})` },
                          { id: 'forms', label: `Forms (${scanResult.categories.forms.issuesCount})` },
                          { id: 'headings', label: `Headings (${scanResult.categories.headings.issuesCount})` },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCategoryFilter(tab.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                            categoryFilter === tab.id
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredIssues.length === 0 ? (
                    <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <h4 className="text-base font-bold text-white">
                        Zero Accessibility Violations in This Category
                      </h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        All automated checks for this filter passed. Remember to also test keyboard navigation and screen reader announcements manually.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredIssues.map((issue, idx) => (
                        <IssueCard
                          key={issue.id}
                          issue={issue}
                          index={idx}
                          defaultExpanded={idx === 0}
                          onApplyFix={handleApplySingleFix}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* VIEW 2: DETAILED ISSUES & PASSED CHECKS EXPLORER                      */}
        {/* ===================================================================== */}
        {activeSection === 'issues' && scanResult && (
          <div className="space-y-6">
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Detailed Accessibility Issues & Remediation Explorer
                </h2>
                <p className="text-xs text-slate-400">
                  Filter by category, severity level, or search by selector / WCAG criterion
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search selector or WCAG..."
                    aria-label="Search detected issues"
                    className="pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* Severity filter buttons */}
                <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                  {(['all', 'critical', 'serious', 'moderate'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverityFilter(sev)}
                      className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap shrink-0 ${
                        severityFilter === sev
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Category filter bar */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Categories (${scanResult.totalIssues})` },
                  { id: 'images', label: `A. Image Alt Text (${scanResult.categories.images.issuesCount})` },
                  { id: 'contrast', label: `B. Color Contrast (${scanResult.categories.contrast.issuesCount})` },
                  { id: 'forms', label: `C. Form Labels (${scanResult.categories.forms.issuesCount})` },
                  { id: 'headings', label: `D. Heading Structure (${scanResult.categories.headings.issuesCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    categoryFilter === tab.id
                      ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {filteredIssues.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">
                  No Issues Match Your Current Filter
                </h3>
                <p className="text-xs text-slate-400">
                  Try clearing your search filter or switch to another category.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIssues.map((issue, idx) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    index={idx}
                    defaultExpanded={idx < 3}
                    onApplyFix={handleApplySingleFix}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* VIEW 3: BEFORE-AND-AFTER DEMONSTRATION (RBU-HK-24 CHALLENGE ITEM #5)   */}
        {/* ===================================================================== */}
        {activeSection === 'demo' && (
          <BeforeAfterDemoView onLoadIntoMainScanner={handleLoadSamplePreset} />
        )}

        {/* ===================================================================== */}
        {/* VIEW 4: PROJECT GUIDE (SIMPLE LANGUAGE) & PRIVATE GITHUB REPO SETUP    */}
        {/* ===================================================================== */}
        {activeSection === 'guide' && <ProjectGuideAndGithubView />}
      </main>

      {/* Quiet, clean footer with automated vs manual testing reminder */}
      <footer className="border-t border-slate-800/80 py-5 px-6 text-xs text-slate-400 mt-12">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            Website Accessibility Checker · Built for Rayat Bahra University × Sunstone Hackathon (RBU-HK-24)
          </div>
          <div>
            Automated WCAG 2.1 Level A/AA Checker · Always pair automated checks with manual keyboard & screen reader testing.
          </div>
        </div>
      </footer>
    </div>
  );
}
