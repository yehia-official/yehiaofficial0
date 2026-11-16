# Asset & Content Verification Checklist — Yehia Mohammed Platform

To maintain 100% personal brand authenticity, this platform avoids stock portrait stand-ins, fictional event photos, fabricated statistics, and invented URLs. Follow this checklist to drop in real assets and verified details.

---

## 1. Personal Portraits (`src/content/profile/site-config.ts`)
- [ ] **Hero Personal Portrait** (Recommended `4:5` aspect ratio, e.g. `1200×1500px` high-res JPG/WebP)
  - Place file at: `public/images/profile/yehia-hero.jpg`
  - Update `portraits.heroPortraitPath` in `src/content/profile/site-config.ts` from `null` to `"/images/profile/yehia-hero.jpg"`.
- [ ] **About Portrait** (Recommended `4:5` aspect ratio)
  - Place file at: `public/images/profile/yehia-about.jpg`
  - Update `portraits.aboutPortraitPath` in `src/content/profile/site-config.ts` from `null` to `"/images/profile/yehia-about.jpg"`.

---

## 2. Official Contact Email & Social Links (`src/content/profile/site-config.ts`)
- [ ] **Public Email Address**
  - Update `contact.publicEmail` and set `contact.emailStatus = "verified"`.
- [ ] **LinkedIn Profile URL**
  - Update `socialLinks[0].url` (e.g., `"https://www.linkedin.com/in/..."`) and set `status: "verified"`.
- [ ] **GitHub Profile URL**
  - Update `socialLinks[1].url` (e.g., `"https://github.com/..."`) and set `status: "verified"`.

---

## 3. Workshop & Event Photography (`src/content/profile/impact.ts`)
- [ ] `public/images/impact/workshop-01.jpg` — Live hands-on AI workshop photo
- [ ] `public/images/impact/campus-02.jpg` — University / student community activity photo
- [ ] `public/images/impact/educators-03.jpg` — Teacher or faculty session photo
- [ ] `public/images/impact/speaking-04.jpg` — Speaking or seminar photo
- Once uploaded, set `imagePath: "/images/impact/..."` and `isPlaceholder: false` for each corresponding entry in `impactGalleryItems`.

---

## 4. Social Proof Metrics (`src/content/profile/metrics.ts`)
- [ ] **Learners Reached (`350+` draft)** — Confirm exact verified count, then set `verified: true` and `status: "verified"`.
- [ ] **Training Sessions** — Add verified figure and set `verified: true`, `status: "verified"`.
- [ ] **Educational Initiatives** — Add verified figure and set `verified: true`, `status: "verified"`.
- [ ] **AI Workshops** — Add verified figure and set `verified: true`, `status: "verified"`.

---

## 5. Verified Testimonials (`src/content/profile/impact.ts`)
- [ ] Collect explicit written permission from workshop participants, faculty members, or institutional organizers.
- [ ] Add entries to `verifiedTestimonials` with `verified: true`, bilingual `quote`, `authorName`, and `authorRole`.

---

## 6. Transactional Email Credentials (`.env`)
- [ ] Configure `RESEND_API_KEY` and `CONTACT_EMAIL` (plus verified sender domain in `RESEND_FROM_EMAIL`) to enable real-time email forwarding alongside PostgreSQL storage.
