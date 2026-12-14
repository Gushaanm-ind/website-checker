#!/usr/bin/env python3
"""End-to-end check of the auto-fix download (guards the "logo.png" bug).

It drives the real interface in Chromium: open the scanner, load the bundled
sample, run the scan, click "Download fixed HTML" and save the file. Then it
proves two things about what was saved:

  1. no <img> carries alt text that is a file name or an icon label
     ("logo.png", "hero.jpg", "image2") - the bug fixed in b4315ba, where
     ICON_ALT was used with .match() so "logo.png" was never recognised;
  2. scanning the saved file again reports 100/100 with no findings, i.e. the
     download really is the corrected page and not the original one.

Run it from the project root with the virtual environment active:

    .venv/bin/python tests/test_download_fix.py

The script starts its own copy of app.py on a free port, so a dev server on
5050 can keep running. To reuse one that is already up:

    ACCESSCHECK_BASE=http://127.0.0.1:5050 .venv/bin/python tests/test_download_fix.py
"""

import os
import re
import socket
import subprocess
import sys
import tempfile
import time

import requests
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from checker.scanner import ALT_FILE_LIKE  # noqa: E402  (needs the path above)

FAILURES = []


def check(name, passed, detail=""):
    print("{:<4} {}{}".format("PASS" if passed else "FAIL", name,
                              "  - " + detail if detail else ""))
    if not passed:
        FAILURES.append(name)


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def wait_for_server(base, timeout=30):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            if requests.get(base + "/healthz", timeout=1).status_code == 200:
                return True
        except requests.RequestException:
            pass
        time.sleep(0.25)
    return False


def start_app():
    """Start app.py on a free port; return (base_url, process or None)."""
    configured = os.environ.get("ACCESSCHECK_BASE", "").strip().rstrip("/")
    if configured:
        if not wait_for_server(configured, timeout=5):
            raise SystemExit("Nothing is answering at {} - is the server running?".format(configured))
        return configured, None

    port = free_port()
    process = subprocess.Popen(
        [sys.executable, "app.py", "--port", str(port)],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    base = "http://127.0.0.1:{}".format(port)
    if not wait_for_server(base):
        process.terminate()
        raise SystemExit("app.py did not start on port {} within 30 s.".format(port))
    return base, process


def save_download(page, destination):
    """Click the download link on the report page and save the file."""
    link = page.locator("section[aria-labelledby='autofix-title'] a[href$='.html']").first
    link.wait_for(state="visible", timeout=15000)
    with page.expect_download(timeout=30000) as download_info:
        link.click()
    download = download_info.value
    path = os.path.join(destination, download.suggested_filename)
    download.save_as(path)
    return download.suggested_filename, path


def scan_sample_in_browser(page, base):
    page.goto(base, wait_until="load")
    page.click("#load-sample")
    # The button fetches the sample and drops it into the editor.
    page.wait_for_function(
        "document.getElementById('html-input') && "
        "document.getElementById('html-input').value.length > 500",
        timeout=20000,
    )
    page.click("button[type='submit']")
    page.wait_for_url(re.compile(r"/report/[0-9a-f]+$"), timeout=90000)


def rescan(path):
    """Upload the saved file through the normal scan route and read the score."""
    with open(path, "rb") as handle:
        response = requests.post(
            BASE + "/scan",
            files={"file": (os.path.basename(path), handle, "text/html")},
            allow_redirects=False,
            timeout=90,
        )
    report_url = BASE + response.headers["Location"]
    page = BeautifulSoup(requests.get(report_url, timeout=30).text, "html.parser")
    score_element = page.select_one(".ring-label strong")
    score = int(score_element.get_text(strip=True)) if score_element else None
    return score, page


BASE, server = start_app()
tmpdir = tempfile.mkdtemp(prefix="accesscheck-test-")
print("Testing against {}\n".format(BASE))

try:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            context = browser.new_context(accept_downloads=True)
            page = context.new_page()

            scan_sample_in_browser(page, BASE)
            filename, saved = save_download(page, tmpdir)
            check("download saved as accesscheck-fixed.html",
                  filename == "accesscheck-fixed.html", filename)
            check("downloaded file is not empty",
                  os.path.getsize(saved) > 1000, "{} bytes".format(os.path.getsize(saved)))
        finally:
            browser.close()

    html = open(saved, encoding="utf-8").read()
    soup = BeautifulSoup(html, "html.parser")
    images = soup.find_all("img")
    alts = [(img.get("alt") or "").strip() for img in images]

    check("fixed file contains the sample's images", len(images) >= 3,
          "{} images".format(len(images)))
    # alt="" is the correct marker for a decorative image, so the attribute has
    # to be present; only the text it carries has to be meaningful.
    check("every image has an alt attribute",
          all(img.get("alt") is not None for img in images),
          "alt values: {}".format(alts or "none"))
    file_like = [alt for alt in alts if ALT_FILE_LIKE.search(alt)]
    check("no alt text is a file name or icon label",
          not file_like, "offending: {}".format(file_like) if file_like else "alts: {}".format(alts))

    score, report = rescan(saved)
    check("rescan of the saved file scores 100", score == 100, "score {}".format(score))
    check("rescan reports no findings",
          "No automated findings" in report.get_text(" ", strip=True))
finally:
    if server is not None:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()

print()
if FAILURES:
    print("{} check(s) failed: {}".format(len(FAILURES), ", ".join(FAILURES)))
    sys.exit(1)
print("All checks passed.")
