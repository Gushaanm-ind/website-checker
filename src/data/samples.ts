export interface SamplePreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  html: string;
}

export const SAMPLE_BEFORE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Campus Tech Fest 2026 - Registration Portal</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }
    .container {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
      padding: 28px;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
    }
    .low-contrast-banner {
      background-color: #f1f5f9;
      color: #94a3b8;
      padding: 12px 16px;
      border-radius: 6px;
      font-size: 14px;
      margin-bottom: 20px;
    }
    .low-contrast-subtitle {
      color: #cbd5e1;
      background-color: #ffffff;
      font-size: 15px;
      margin-top: 4px;
    }
    .gallery {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin: 20px 0;
    }
    .card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px;
      background: #ffffff;
    }
    .form-box {
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      margin-top: 20px;
    }
    .form-row {
      margin-bottom: 14px;
    }
    input, select, textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .submit-btn {
      background-color: #fef08a;
      color: #ca8a04;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- ISSUE 1 (Headings): Starting with H3 before H1, and having multiple H1 tags later -->
    <h3>Rayat Bahra University Annual Innovation Meet</h3>
    <h1>Campus Tech Fest 2026</h1>
    <p class="low-contrast-subtitle">Join 500+ student developers for a 24-hour coding marathon and robotics showcase.</p>

    <!-- ISSUE 2 (Contrast): #94a3b8 text on #f1f5f9 background = 2.28:1 contrast ratio (Fails WCAG AA 4.5:1) -->
    <div class="low-contrast-banner">
      Early bird registration closes this Friday at 5:00 PM IST. Bring your college ID card to the main auditorium.
    </div>

    <!-- ISSUE 3 (Headings): Skipped heading level from H1 directly to H4 -->
    <h4>Event Highlights & Keynote Speakers</h4>

    <div class="gallery">
      <div class="card">
        <!-- ISSUE 4 (Image Alt Text): Missing alt attribute entirely -->
        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='140' viewBox='0 0 300 140'><rect width='300' height='140' fill='%231e293b'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='15'>Hackathon Main Stage</text></svg>" width="100%" height="120">
        <p>24-Hour Open Innovation Hackathon in Auditorium Block B.</p>
      </div>
      <div class="card">
        <!-- ISSUE 5 (Image Alt Text): Unhelpful camera filename used as alt text -->
        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='140' viewBox='0 0 300 140'><rect width='300' height='140' fill='%230f172a'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23a7f3d0' font-family='sans-serif' font-size='15'>Robotics Arena</text></svg>" alt="DSC_00492_final.jpg" width="100%" height="120">
        <p>Autonomous line-follower and drone demonstration zone.</p>
      </div>
    </div>

    <!-- ISSUE 6 (Headings): Second H1 on the same page -->
    <h1>Student Registration Form</h1>

    <form class="form-box" onsubmit="return false;">
      <!-- ISSUE 7 (Form Labels): Text input with only placeholder, no <label> or aria-label -->
      <div class="form-row">
        <input type="text" name="student_name" placeholder="Enter your full name">
      </div>

      <!-- ISSUE 8 (Form Labels): Email input without associated label -->
      <div class="form-row">
        <input type="email" name="student_email" placeholder="University email address">
      </div>

      <!-- ISSUE 9 (Form Labels): Select dropdown with no accessible label -->
      <div class="form-row">
        <select name="track">
          <option value="">Choose competition track...</option>
          <option value="web">Web & Accessibility Track (RBU-HK-24)</option>
          <option value="iot">Robotics & Smart Hardware</option>
          <option value="cyber">Cybersecurity CTF</option>
        </select>
      </div>

      <!-- ISSUE 10 (Contrast): Low contrast button text #ca8a04 on #fef08a (2.53:1 ratio) -->
      <button type="submit" class="submit-btn">Complete Registration</button>
    </form>
  </div>
</body>
</html>`;

export const SAMPLE_AFTER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Campus Tech Fest 2026 - Registration Portal</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
    }
    .container {
      max-width: 720px;
      margin: 0 auto;
      background: #ffffff;
      padding: 28px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
    }
    .kicker {
      color: #1e40af;
      font-weight: 600;
      font-size: 13px;
      margin-bottom: 4px;
    }
    .accessible-banner {
      background-color: #eff6ff;
      color: #1e3a8a;
      border: 1px solid #bfdbfe;
      padding: 12px 16px;
      border-radius: 6px;
      font-size: 14px;
      margin-bottom: 20px;
    }
    .accessible-subtitle {
      color: #334155;
      background-color: #ffffff;
      font-size: 15px;
      margin-top: 4px;
    }
    .gallery {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin: 20px 0;
    }
    .card {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 12px;
      background: #ffffff;
    }
    .form-box {
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      margin-top: 20px;
    }
    .form-row {
      margin-bottom: 16px;
    }
    label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #0f172a;
      margin-bottom: 6px;
    }
    input, select, textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid #64748b;
      border-radius: 6px;
      font-size: 14px;
      color: #0f172a;
      background-color: #ffffff;
      box-sizing: border-box;
    }
    .submit-btn {
      background-color: #1d4ed8;
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <main class="container">
    <!-- FIXED 1 (Headings): Styled paragraph kicker + single primary H1 heading -->
    <p class="kicker">Rayat Bahra University Annual Innovation Meet</p>
    <h1>Campus Tech Fest 2026</h1>
    <p class="accessible-subtitle">Join 500+ student developers for a 24-hour coding marathon and robotics showcase.</p>

    <!-- FIXED 2 (Contrast): #1e3a8a text on #eff6ff background = 9.42:1 contrast ratio (Passes WCAG AA & AAA) -->
    <div class="accessible-banner">
      Early bird registration closes this Friday at 5:00 PM IST. Bring your college ID card to the main auditorium.
    </div>

    <!-- FIXED 3 (Headings): Sequential H2 heading under H1 -->
    <h2>Event Highlights & Keynote Speakers</h2>

    <div class="gallery">
      <div class="card">
        <!-- FIXED 4 (Image Alt Text): Clear descriptive alt text -->
        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='140' viewBox='0 0 300 140'><rect width='300' height='140' fill='%231e293b'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%2338bdf8' font-family='sans-serif' font-size='15'>Hackathon Main Stage</text></svg>" alt="Students collaborating on laptops at the 24-hour Hackathon Main Stage" width="100%" height="120">
        <p>24-Hour Open Innovation Hackathon in Auditorium Block B.</p>
      </div>
      <div class="card">
        <!-- FIXED 5 (Image Alt Text): Replaced DSC_00492_final.jpg with meaningful description -->
        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='140' viewBox='0 0 300 140'><rect width='300' height='140' fill='%230f172a'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23a7f3d0' font-family='sans-serif' font-size='15'>Robotics Arena</text></svg>" alt="Autonomous line-follower robot navigating the Robotics Arena track" width="100%" height="120">
        <p>Autonomous line-follower and drone demonstration zone.</p>
      </div>
    </div>

    <!-- FIXED 6 (Headings): Uses H2 for form section instead of duplicate H1 -->
    <h2>Student Registration Form</h2>

    <form class="form-box" onsubmit="return false;">
      <!-- FIXED 7 (Form Labels): Explicit <label for="student-name"> linked to input id -->
      <div class="form-row">
        <label for="student-name">Full Name</label>
        <input type="text" id="student-name" name="student_name" placeholder="e.g.,iya Sharma">
      </div>

      <!-- FIXED 8 (Form Labels): Explicit <label for="student-email"> linked to input id -->
      <div class="form-row">
        <label for="student-email">University Email Address</label>
        <input type="email" id="student-email" name="student_email" placeholder="name@rbu.edu.in">
      </div>

      <!-- FIXED 9 (Form Labels): Explicit <label for="competition-track"> linked to select id -->
      <div class="form-row">
        <label for="competition-track">Competition Track</label>
        <select id="competition-track" name="track">
          <option value="">Choose competition track...</option>
          <option value="web">Web & Accessibility Track (RBU-HK-24)</option>
          <option value="iot">Robotics & Smart Hardware</option>
          <option value="cyber">Cybersecurity CTF</option>
        </select>
      </div>

      <!-- FIXED 10 (Contrast): High-contrast button (#ffffff on #1d4ed8 = 6.70:1 ratio) -->
      <button type="submit" class="submit-btn">Complete Registration</button>
    </form>
  </main>
</body>
</html>`;

export const SAMPLE_ECOMMERCE_BROKEN = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>QuickCart Checkout</title>
  <style>
    body { font-family: sans-serif; background: #ffffff; padding: 20px; }
    .muted-price { color: #d1d5db; background: #ffffff; font-size: 14px; }
    .promo-strip { background: #dcfce7; color: #86efac; padding: 10px; }
    input { display: block; margin: 10px 0; padding: 8px; width: 100%; max-width: 320px; }
  </style>
</head>
<body>
  <!-- Missing H1 entirely, jumps straight to H2 and H5 -->
  <h2>QuickCart Express Checkout</h2>
  <div class="promo-strip">Free delivery on orders above Rs. 499</div>

  <div style="margin: 16px 0;">
    <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='100'><rect width='160' height='100' fill='%23334155'/></svg>" width="160" height="100">
    <h5>Wireless Noise-Cancelling Headphones</h5>
    <p class="muted-price">Special Discount Price: Rs. 2,499 (Inclusive of taxes)</p>
  </div>

  <form onsubmit="return false;">
    <input type="text" placeholder="Shipping Street Address">
    <input type="tel" placeholder="10-digit Mobile Number">
    <button type="submit">Place Order</button>
  </form>
</body>
</html>`;

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'before',
    name: 'RBU-HK-24 Flawed Sample (Before Fix)',
    badge: '10 Intentional Violations',
    description: 'Contains missing alt text, filename alt attribute, low contrast text (2.28:1), unlabeled form controls, and broken heading structure.',
    html: SAMPLE_BEFORE_HTML,
  },
  {
    id: 'after',
    name: 'RBU-HK-24 Remediated Sample (After Fix)',
    badge: '100/100 Accessible',
    description: 'The fixed version of the Campus Tech Fest page with descriptive alt text, 6.7:1+ WCAG AA contrast, linked <label for> tags, and clean H1-H2 outline.',
    html: SAMPLE_AFTER_HTML,
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Checkout (Practice Test)',
    badge: '6 Intentional Violations',
    description: 'A realistic online store checkout page missing an H1 heading, skipping to H5, using low-contrast pricing text, and missing input labels.',
    html: SAMPLE_ECOMMERCE_BROKEN,
  },
];
