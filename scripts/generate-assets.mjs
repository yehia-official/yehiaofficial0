import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

if (!fs.existsSync(edgePath)) {
  console.error("Microsoft Edge not found at", edgePath);
  process.exit(1);
}

const photoPath = path.resolve("public/images/profile/yehia-hero.jpg");
let photoBase64 = "";
if (fs.existsSync(photoPath)) {
  const photoBuf = fs.readFileSync(photoPath);
  photoBase64 = `data:image/jpeg;base64,${photoBuf.toString("base64")}`;
}

function captureHtml(htmlContent, outputPath, width, height) {
  const tempHtml = path.resolve(`temp_${Date.now()}_${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(tempHtml, htmlContent, "utf-8");

  try {
    const cmd = `"${edgePath}" --headless --disable-gpu --screenshot="${path.resolve(outputPath)}" --window-size=${width},${height} --hide-scrollbars --default-background-color=00000000 "file:///${tempHtml.replace(/\\/g, "/")}"`;
    execSync(cmd, { stdio: "pipe" });
    console.log(`✓ Created: ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
  } finally {
    if (fs.existsSync(tempHtml)) {
      fs.unlinkSync(tempHtml);
    }
  }
}

// 1. Generate apple-touch-icon.png (180x180)
const iconHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 180px;
    height: 180px;
    background: #120826;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .card {
    width: 156px;
    height: 156px;
    background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #B02C8F 100%);
    border: 3px solid #E7DFF4;
    border-radius: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 25px rgba(0,0,0,0.45);
  }
  .text {
    font-size: 72px;
    font-weight: 900;
    color: #FFFFFF;
    letter-spacing: -2px;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="text">YH.</div>
  </div>
</body>
</html>`;

captureHtml(iconHtml, "public/apple-touch-icon.png", 180, 180);

// Also copy icon to public/icon.png
captureHtml(iconHtml, "public/icon.png", 180, 180);

// 2. Generate Arabic OG Card (1200x630)
const ogArHtml = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background-color: #120826;
    background-image:
      radial-gradient(circle at 12% 18%, rgba(124, 58, 237, 0.42) 0%, transparent 48%),
      radial-gradient(circle at 88% 82%, rgba(224, 85, 155, 0.32) 0%, transparent 48%),
      linear-gradient(rgba(196, 181, 253, 0.04) 1.5px, transparent 1.5px),
      linear-gradient(90deg, rgba(196, 181, 253, 0.04) 1.5px, transparent 1.5px);
    background-size: 100% 100%, 100% 100%, 48px 48px, 48px 48px;
    font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
    color: #FFFFFF;
    padding: 50px 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 3px solid #7C3AED;
    position: relative;
  }
  
  .corner-decor {
    position: absolute;
    top: 24px;
    left: 24px;
    width: 36px;
    height: 36px;
    border-top: 3px solid #C4B5FD;
    border-left: 3px solid #C4B5FD;
  }
  .corner-decor-br {
    position: absolute;
    bottom: 24px;
    right: 24px;
    width: 36px;
    height: 36px;
    border-bottom: 3px solid #C4B5FD;
    border-right: 3px solid #C4B5FD;
  }

  .content-col {
    flex: 1;
    max-width: 680px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    z-index: 10;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
  }

  .logo-box {
    background: #7C3AED;
    color: white;
    font-weight: 900;
    font-size: 20px;
    padding: 6px 14px;
    border-radius: 12px;
    border: 2px solid white;
    box-shadow: 3px 3px 0 #1A0B33;
    font-family: 'Segoe UI', sans-serif;
  }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 800;
    color: #C4B5FD;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .eyebrow-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #E0559B;
  }

  .title {
    font-size: 64px;
    font-weight: 900;
    line-height: 1.2;
    color: #FFFFFF;
    letter-spacing: -1px;
    margin-bottom: 8px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.5);
  }

  .subtitle {
    font-size: 32px;
    font-weight: 800;
    line-height: 1.3;
    background: linear-gradient(135deg, #C4B5FD 0%, #F9A8D4 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 18px;
  }

  .desc {
    font-size: 20px;
    font-weight: 600;
    line-height: 1.6;
    color: #CABCE4;
    margin-bottom: 24px;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
  }

  .tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }

  .tag {
    background: rgba(124, 58, 237, 0.22);
    border: 1.5px solid #7C3AED;
    color: #F7F3FC;
    padding: 6px 16px;
    border-radius: 9999px;
    font-size: 14px;
    font-weight: 700;
  }

  .tag-highlight {
    background: #7C3AED;
    color: white;
    border-color: #C4B5FD;
  }

  .footer-row {
    display: flex;
    align-items: center;
    gap: 24px;
    padding-top: 14px;
    border-top: 1.5px dashed rgba(196, 181, 253, 0.2);
  }

  .domain {
    font-size: 19px;
    font-weight: 800;
    color: #C4B5FD;
    direction: ltr;
    font-family: 'Segoe UI', sans-serif;
  }

  .badge-practical {
    font-size: 13px;
    font-weight: 800;
    color: #E0559B;
    background: rgba(224, 85, 155, 0.15);
    padding: 4px 12px;
    border-radius: 8px;
    border: 1px solid rgba(224, 85, 155, 0.4);
  }

  /* Right Image Card */
  .visual-col {
    position: relative;
    width: 360px;
    height: 480px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }

  .photo-frame {
    width: 340px;
    height: 460px;
    border-radius: 28px;
    border: 3.5px solid #FFFFFF;
    background: #221245;
    box-shadow: 12px 14px 0px #7C3AED, 0 20px 40px rgba(0,0,0,0.6);
    overflow: hidden;
    position: relative;
    transform: rotate(-1.5deg);
  }

  .photo-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .photo-floating-pill {
    position: absolute;
    bottom: 18px;
    right: 18px;
    background: #1A0B33;
    border: 2px solid #7C3AED;
    color: #FFFFFF;
    padding: 6px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 800;
    box-shadow: 3px 3px 0 #7C3AED;
    direction: ltr;
  }
</style>
</head>
<body>
  <div class="corner-decor"></div>
  <div class="corner-decor-br"></div>

  <div class="content-col">
    <div class="brand-row">
      <div class="logo-box">YH.</div>
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        مدرب الذكاء الاصطناعي في التعليم
      </div>
    </div>

    <h1 class="title">يحيى محمد</h1>
    <div class="subtitle">AI in Education Trainer</div>
    
    <p class="desc">
      تعلّم الذكاء الاصطناعي بالتنفيذ العملي — ورش عمل ومسارات تطبيقية للطلاب والمعلمين والمؤسسات التعليمية.
    </p>

    <div class="tags-row">
      <span class="tag tag-highlight">✦ تدريب تطبيقي</span>
      <span class="tag">للطلاب</span>
      <span class="tag">للمعلمين</span>
      <span class="tag">للمؤسسات</span>
      <span class="tag">هندسة الأوامر</span>
    </div>

    <div class="footer-row">
      <span class="domain">yehiamohammed.com</span>
      <span class="badge-practical">✦ ورش عمل ومعسكرات تفاعلية</span>
    </div>
  </div>

  <div class="visual-col">
    <div class="photo-frame">
      ${photoBase64 ? `<img src="${photoBase64}" class="photo-img" alt="Yehia Mohammed" />` : ''}
      <div class="photo-floating-pill">✦ YEHIA MOHAMMED</div>
    </div>
  </div>
</body>
</html>`;

captureHtml(ogArHtml, "public/images/og-image-ar.png", 1200, 630);

// 3. Generate English OG Card (1200x630)
const ogEnHtml = `<!DOCTYPE html>
<html dir="ltr" lang="en">
<head>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background-color: #120826;
    background-image:
      radial-gradient(circle at 12% 18%, rgba(124, 58, 237, 0.42) 0%, transparent 48%),
      radial-gradient(circle at 88% 82%, rgba(224, 85, 155, 0.32) 0%, transparent 48%),
      linear-gradient(rgba(196, 181, 253, 0.04) 1.5px, transparent 1.5px),
      linear-gradient(90deg, rgba(196, 181, 253, 0.04) 1.5px, transparent 1.5px);
    background-size: 100% 100%, 100% 100%, 48px 48px, 48px 48px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    color: #FFFFFF;
    padding: 50px 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 3px solid #7C3AED;
    position: relative;
  }
  
  .corner-decor {
    position: absolute;
    top: 24px;
    right: 24px;
    width: 36px;
    height: 36px;
    border-top: 3px solid #C4B5FD;
    border-right: 3px solid #C4B5FD;
  }
  .corner-decor-bl {
    position: absolute;
    bottom: 24px;
    left: 24px;
    width: 36px;
    height: 36px;
    border-bottom: 3px solid #C4B5FD;
    border-left: 3px solid #C4B5FD;
  }

  .content-col {
    flex: 1;
    max-width: 680px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    z-index: 10;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 20px;
  }

  .logo-box {
    background: #7C3AED;
    color: white;
    font-weight: 900;
    font-size: 20px;
    padding: 6px 14px;
    border-radius: 12px;
    border: 2px solid white;
    box-shadow: 3px 3px 0 #1A0B33;
  }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 800;
    color: #C4B5FD;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .eyebrow-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #E0559B;
  }

  .title {
    font-size: 64px;
    font-weight: 900;
    line-height: 1.12;
    color: #FFFFFF;
    letter-spacing: -1.5px;
    margin-bottom: 10px;
    text-shadow: 0 4px 18px rgba(0,0,0,0.5);
  }

  .subtitle {
    font-size: 30px;
    font-weight: 800;
    line-height: 1.25;
    background: linear-gradient(135deg, #C4B5FD 0%, #F9A8D4 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 18px;
  }

  .desc {
    font-size: 19px;
    font-weight: 500;
    line-height: 1.55;
    color: #CABCE4;
    margin-bottom: 24px;
  }

  .tags-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }

  .tag {
    background: rgba(124, 58, 237, 0.22);
    border: 1.5px solid #7C3AED;
    color: #F7F3FC;
    padding: 6px 16px;
    border-radius: 9999px;
    font-size: 13.5px;
    font-weight: 700;
  }

  .tag-highlight {
    background: #7C3AED;
    color: white;
    border-color: #C4B5FD;
  }

  .footer-row {
    display: flex;
    align-items: center;
    gap: 24px;
    padding-top: 14px;
    border-top: 1.5px dashed rgba(196, 181, 253, 0.2);
  }

  .domain {
    font-size: 19px;
    font-weight: 800;
    color: #C4B5FD;
  }

  .badge-practical {
    font-size: 13px;
    font-weight: 800;
    color: #E0559B;
    background: rgba(224, 85, 155, 0.15);
    padding: 4px 12px;
    border-radius: 8px;
    border: 1px solid rgba(224, 85, 155, 0.4);
  }

  /* Right Image Card */
  .visual-col {
    position: relative;
    width: 360px;
    height: 480px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }

  .photo-frame {
    width: 340px;
    height: 460px;
    border-radius: 28px;
    border: 3.5px solid #FFFFFF;
    background: #221245;
    box-shadow: 12px 14px 0px #7C3AED, 0 20px 40px rgba(0,0,0,0.6);
    overflow: hidden;
    position: relative;
    transform: rotate(1.5deg);
  }

  .photo-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .photo-floating-pill {
    position: absolute;
    bottom: 18px;
    left: 18px;
    background: #1A0B33;
    border: 2px solid #7C3AED;
    color: #FFFFFF;
    padding: 6px 14px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 800;
    box-shadow: 3px 3px 0 #7C3AED;
  }
</style>
</head>
<body>
  <div class="corner-decor"></div>
  <div class="corner-decor-bl"></div>

  <div class="content-col">
    <div class="brand-row">
      <div class="logo-box">YH.</div>
      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        AI in Education Trainer
      </div>
    </div>

    <h1 class="title">Yehia Mohammed</h1>
    <div class="subtitle">Making AI Useful for Learning & Teaching</div>
    
    <p class="desc">
      Hands-on GenAI workshops, prompt frameworks, and productivity workflows for students, educators, and institutions.
    </p>

    <div class="tags-row">
      <span class="tag tag-highlight">✦ Practical AI</span>
      <span class="tag">For Students</span>
      <span class="tag">For Educators</span>
      <span class="tag">For Institutions</span>
      <span class="tag">Prompt Engineering</span>
    </div>

    <div class="footer-row">
      <span class="domain">yehiamohammed.com</span>
      <span class="badge-practical">✦ Hands-on Workshops & Bootcamps</span>
    </div>
  </div>

  <div class="visual-col">
    <div class="photo-frame">
      ${photoBase64 ? `<img src="${photoBase64}" class="photo-img" alt="Yehia Mohammed" />` : ''}
      <div class="photo-floating-pill">✦ YEHIA MOHAMMED</div>
    </div>
  </div>
</body>
</html>`;

captureHtml(ogEnHtml, "public/images/og-image-en.png", 1200, 630);

// Default copy
fs.copyFileSync("public/images/og-image-ar.png", "public/images/og-image.png");
console.log("✓ Copied default og-image.png");
