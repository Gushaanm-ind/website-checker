import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  Lock,
  Terminal,
  BookOpen,
  Users,
  Lightbulb,
  Compass,
  FileCode2,
} from 'lucide-react';
import { PYTHON_PROJECT_FILES, ProjectSourceFile } from '../data/pythonProjectFiles';

export const ProjectGuideAndGithubView: React.FC = () => {
  const [githubUsername, setGithubUsername] = useState('your-github-username');
  const [repoName, setRepoName] = useState('website-accessibility-checker-rbu-hk-24');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedGit, setCopiedGit] = useState(false);
  const [copiedFile, setCopiedFile] = useState(false);

  const selectedFile: ProjectSourceFile =
    PYTHON_PROJECT_FILES[selectedFileIndex] || PYTHON_PROJECT_FILES[0];

  const gitCommands = `# 1. Initialize Git inside your project folder
git init

# 2. Stage all project files (.gitignore excludes node_modules and .env)
git add .

# 3. Create your first commit
git commit -m "Initial commit: Website Accessibility Checker (RBU-HK-24)"

# 4. Set the main branch name
git branch -M main

# 5. Link to your Private GitHub Repository
git remote add origin https://github.com/${githubUsername.trim() || 'your-github-username'}/${repoName.trim() || 'website-accessibility-checker-rbu-hk-24'}.git

# 6. Push your code to GitHub
git push -u origin main`;

  const handleCopyGitCommands = () => {
    navigator.clipboard.writeText(gitCommands);
    setCopiedGit(true);
    setTimeout(() => setCopiedGit(false), 2000);
  };

  const handleCopySelectedFile = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 2000);
  };

  const handleDownloadFile = (file: ProjectSourceFile) => {
    const filename = file.path.split('/').pop() || 'file.txt';
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCompleteGuide = () => {
    const readmeFile = PYTHON_PROJECT_FILES[0];
    handleDownloadFile({
      ...readmeFile,
      path: 'PROJECT_GUIDE_AND_README.md',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Card with 1-Click Download of the Simple Language Guide File */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono text-sky-400">
            Complete Project Documentation · Simple Language Guide · Private GitHub Repo Setup
          </div>
          <h2 className="text-xl font-bold text-white">
            Everything You Need to Understand, Present & Publish This Project
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Below is the complete guide in simple, everyday English explaining{' '}
            <strong className="text-white">why this project is made</strong>,{' '}
            <strong className="text-white">how to use it</strong>,{' '}
            <strong className="text-white">who uses it</strong>,{' '}
            <strong className="text-white">why and for whom it is useful</strong>, along with step-by-step instructions to publish it as a{' '}
            <strong className="text-emerald-400">Private Repository on GitHub</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCompleteGuide}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download Simple Guide (README.md)</span>
          </button>
        </div>
      </div>

      {/* 4 Core Simple-Language Explanations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. WHY IS IT MADE? */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-sky-400">
            <Lightbulb className="w-5 h-5 shrink-0" />
            <h3 className="text-base font-bold text-white">
              1. Why Was This Project Made? (The Problem)
            </h3>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Millions of people with disabilities cannot use everyday websites because developers accidentally leave invisible barriers in their HTML code:
          </p>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong className="text-white">Missing Image Alt Text:</strong> Blind users rely on screen readers (software that reads the screen aloud). If an <code className="font-mono text-sky-300">&lt;img&gt;</code> tag has no <code className="font-mono text-sky-300">alt</code> description, the screen reader reads out meaningless file names like <code className="font-mono text-red-300">"DSC_00492.jpg"</code>.
            </li>
            <li>
              <strong className="text-white">Poor Color Contrast:</strong> Light-gray text on a white background is nearly invisible to people with low vision, color blindness, or aging eyes.
            </li>
            <li>
              <strong className="text-white">Unlabeled Form Inputs:</strong> When an <code className="font-mono text-sky-300">&lt;input&gt;</code> box lacks a linked <code className="font-mono text-sky-300">&lt;label&gt;</code>, keyboard and voice-control users cannot tell what information to type into the box.
            </li>
            <li>
              <strong className="text-white">Broken Headings:</strong> Screen readers use <code className="font-mono text-sky-300">&lt;h1&gt;</code>–<code className="font-mono text-sky-300">&lt;h6&gt;</code> tags like a book's Table of Contents. Skipping from <code className="font-mono text-sky-300">&lt;h1&gt;</code> straight to <code className="font-mono text-sky-300">&lt;h4&gt;</code> breaks navigation.
            </li>
          </ul>
          <p className="text-xs text-slate-400 pt-1">
            Developers usually find out only after users complain. This tool turns accessibility into a fast, 5-second check before publishing a website.
          </p>
        </div>

        {/* 2. WHO USES IT & FOR WHOM IS IT USEFUL? */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <Users className="w-5 h-5 shrink-0" />
            <h3 className="text-base font-bold text-white">
              2. Who Uses It & For Whom Is It Useful?
            </h3>
          </div>
          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div>
              <div className="font-semibold text-white mb-1">
                A. Who Directly Uses This Tool?
              </div>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong className="text-slate-100">College Students & Beginner Developers:</strong> To check their HTML projects and learn accessible coding habits early.
                </li>
                <li>
                  <strong className="text-slate-100">Frontend Web Developers & UI Designers:</strong> To verify color contrast ratios (WCAG AA 4.5:1) and form labels before deployment.
                </li>
                <li>
                  <strong className="text-slate-100">QA Testers & Hackathon Evaluators:</strong> To quickly audit pages and generate a clear 0–100 score and priority fix list.
                </li>
              </ul>
            </div>

            <div className="pt-1 border-t border-slate-800">
              <div className="font-semibold text-emerald-400 mb-1">
                B. Who Benefits From the Fixed Websites?
              </div>
              <ul className="space-y-1.5 list-disc pl-4">
                <li>
                  <strong className="text-slate-100">Blind & Visually Impaired Users</strong> using screen readers (NVDA, JAWS, Apple VoiceOver).
                </li>
                <li>
                  <strong className="text-slate-100">People with Low Vision or Color Blindness</strong> who need strong text contrast.
                </li>
                <li>
                  <strong className="text-slate-100">People with Motor Disabilities</strong> who navigate forms using only the keyboard <code className="font-mono">Tab</code> key or voice commands.
                </li>
                <li>
                  <strong className="text-slate-100">Colleges, Governments & Businesses</strong> that want their portals to be inclusive for every citizen.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 3. WHY IS IT USEFUL? */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <BookOpen className="w-5 h-5 shrink-0" />
            <h3 className="text-base font-bold text-white">
              3. Why Is This Tool Useful? (Key Advantages)
            </h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong className="text-white">Explains "Why" in Simple English:</strong> Official WCAG rules are long and technical. Our tool translates every violation into plain beginner-friendly language.
            </li>
            <li>
              <strong className="text-white">Real DOM & Contrast Math (Not Fake Guessing):</strong> Calculates actual WCAG 2.1 relative luminance contrast ratios (e.g., <code className="font-mono text-amber-300">2.28:1</code> vs required <code className="font-mono text-emerald-300">4.5:1</code>) and parses real HTML trees.
            </li>
            <li>
              <strong className="text-white">Gives Ready-to-Use HTML Fixes:</strong> Shows the exact broken HTML line alongside a corrected HTML snippet, plus a one-click <strong className="text-emerald-400">"Apply Fix to Editor"</strong> button.
            </li>
            <li>
              <strong className="text-white">Transparent 0–100 Score & Priority Order:</strong> Ranks issues from Critical → Serious → Moderate → Minor so developers fix the biggest roadblocks first.
            </li>
            <li>
              <strong className="text-white">Proves Improvement Live:</strong> The built-in Before-and-After Demo scans a broken sample page (<code className="font-mono">20/100</code>) and proves that applying the fixes raises the score to <code className="font-mono text-emerald-400">100/100</code>.
            </li>
          </ul>
        </div>

        {/* 4. HOW TO USE IT (STEP-BY-STEP) */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2.5 text-sky-400">
            <Compass className="w-5 h-5 shrink-0" />
            <h3 className="text-base font-bold text-white">
              4. How to Use It (5 Easy Steps)
            </h3>
          </div>
          <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-decimal pl-4">
            <li>
              <strong className="text-white">Load HTML (Item 1):</strong> Go to the <strong className="text-sky-300">Scanner & Editor</strong> tab. Paste your HTML code, upload an <code className="font-mono">.html</code> file from your computer, or pick a built-in Sample Page.
            </li>
            <li>
              <strong className="text-white">Run Checks (Item 2):</strong> Click <strong className="text-sky-300">Run Accessibility Scan</strong>. The engine checks Image Alt Text, Color Contrast, Form Labels, and Heading Hierarchy.
            </li>
            <li>
              <strong className="text-white">Review Score & Priority List (Item 4):</strong> Check your <strong className="text-sky-300">0–100 Accessibility Score</strong>, category pass/fail breakdown, and the transparent scoring formula.
            </li>
            <li>
              <strong className="text-white">Read Explanations & Apply Fixes (Item 3):</strong> Click any detected issue to see the affected element, WCAG criterion, plain-English explanation, and click <strong className="text-emerald-400">Apply Fix to Editor</strong> to repair it automatically.
            </li>
            <li>
              <strong className="text-white">Show Before-and-After Demo (Item 5):</strong> Open the <strong className="text-sky-300">Before & After Demo</strong> tab during your presentation to demonstrate the score jumping from <strong className="text-red-400">20/100</strong> to <strong className="text-emerald-400">100/100</strong>.
            </li>
          </ol>
        </div>
      </div>

      {/* SECTION: How to Publish as a Private Repository on GitHub */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                How to Publish This Project as a Private Repository on GitHub
              </h3>
              <p className="text-xs text-slate-400">
                Enter your GitHub username below to generate personalized copy-paste commands
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="gh-username-input"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Your GitHub Username
              </label>
              <input
                id="gh-username-input"
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="e.g. gushaanm07"
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label
                htmlFor="gh-repo-input"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Private Repository Name
              </label>
              <input
                id="gh-repo-input"
                type="text"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                placeholder="website-accessibility-checker-rbu-hk-24"
                className="w-full px-3.5 py-2 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Step-by-step instructions */}
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-semibold text-white text-sm">
                  Step 1: Create the Private Repo on GitHub.com
                </div>
                <ol className="list-decimal pl-4 space-y-1.5">
                  <li>
                    Log in to GitHub and open{' '}
                    <span className="font-mono text-sky-400">https://github.com/new</span>
                  </li>
                  <li>
                    Set Repository name to{' '}
                    <code className="font-mono text-emerald-300">{repoName}</code>
                  </li>
                  <li>
                    Under Visibility, select <strong className="text-emerald-400">Private</strong> (so only you and people you invite can view it).
                  </li>
                  <li>
                    Keep <em>"Add a README file"</em> <strong>unchecked</strong> (your project already includes <code className="font-mono">README.md</code>).
                  </li>
                  <li>
                    Click <strong className="text-white">Create repository</strong>.
                  </li>
                </ol>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="font-semibold text-white text-sm">
                  Step 2: Push via Terminal OR Upload via Browser
                </div>
                <p>
                  <strong className="text-sky-300">Using Terminal:</strong> Run the 6 commands on the right inside your project folder.
                </p>
                <p>
                  <strong className="text-emerald-300">Without Terminal (Browser Drag & Drop):</strong> On your newly created GitHub repo page, click{' '}
                  <em>"uploading an existing file"</em>, drag your project files in, and click{' '}
                  <strong>Commit changes</strong>.
                </p>
              </div>
            </div>

            {/* Copyable Git Commands */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Terminal className="w-3.5 h-3.5 text-sky-400" />
                  <span>Terminal Commands to Push to Private GitHub Repo</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyGitCommands}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedGit ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied Commands</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Commands</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap flex-1">
                {gitCommands}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: Browse & Download Project Files (README.md + Python Flask Suite) */}
      <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                Project Files & Modular Python Flask Codebase (RBU-HK-24 Structure)
              </h3>
              <p className="text-xs text-slate-400">
                Inspect, copy, or download README.md, app.py, scanner.py, accessibility.py, scoring.py, suggestions.py, and sample HTML files
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* File list sidebar */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/40 p-3 space-y-1">
            {PYTHON_PROJECT_FILES.map((file, idx) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-mono transition-colors flex items-center justify-between gap-2 ${
                  selectedFileIndex === idx
                    ? 'bg-sky-600/20 text-sky-300 border border-sky-500/40 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <span className="truncate">{file.path}</span>
              </button>
            ))}
          </div>

          {/* Code viewer */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/70">
              <div>
                <div className="text-xs font-mono font-semibold text-white">
                  {selectedFile.path}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">{selectedFile.purpose}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySelectedFile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedFile ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy File</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile(selectedFile)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </button>
              </div>
            </div>

            <pre className="p-5 text-xs font-mono text-slate-200 bg-slate-950 overflow-auto max-h-[540px] whitespace-pre-wrap leading-relaxed">
              {selectedFile.content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
