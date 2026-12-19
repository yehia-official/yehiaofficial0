import type { SocialLinkItem, SupportedLocale } from "@/types";

export const siteConfig = {
  brandLogo: "YH.",
  personName: {
    en: "Yehia Mohammed",
    ar: "يحيى محمد",
  } satisfies Record<SupportedLocale, string>,
  roleTitle: {
    en: "AI in Education Trainer",
    ar: "مدرب الذكاء الاصطناعي في التعليم",
  } satisfies Record<SupportedLocale, string>,
  tagline: {
    en: "Making AI useful for learning, teaching, and education.",
    ar: "نجعل الذكاء الاصطناعي أداة عملية نافعة للتعلّم والتدريس والتعليم.",
  } satisfies Record<SupportedLocale, string>,
  supportingMessage: {
    en: "Helping students, educators, and institutions understand AI and turn it into practical learning experiences.",
    ar: "مساعدة الطلاب والمعلمين والمؤسسات التعليمية على فهم الذكاء الاصطناعي وتحويله إلى تجارب تعلّم تطبيقية حقيقية.",
  } satisfies Record<SupportedLocale, string>,
  portraits: {
    // ── PERSONAL PHOTO SLOTS ──────────────────────────────────────────
    // Drop your real photographs into the `public/images/profile/` folder
    // using EXACTLY these file names — the site detects them automatically
    // and swaps the designed placeholder for your photo. No code edits needed.
    //
    //   public/images/profile/yehia-hero.jpg   -> Hero section portrait
    //                                          (recommended 4:5, 1200×1500px)
    //   public/images/profile/yehia-about.jpg  -> About section portrait
    //                                          (recommended 4:5, 1200×1500px)
    //
    // Until those files exist, an intentional branded placeholder is shown.
    heroPortraitPath: "/images/profile/yehia-hero.jpg" as string | null,
    heroPortraitExpectedFile: "public/images/profile/yehia-hero.jpg",
    aboutPortraitPath: "/images/profile/yehia-about.jpg" as string | null,
    aboutPortraitExpectedFile: "public/images/profile/yehia-about.jpg",
  },
  contact: {
    publicEmail: "yehiaofficial10@gmail.com",
    emailStatus: "verified" as "verified" | "placeholder",
  },
  socialLinks: [
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/yehia-mohammed-1518a1222",
      status: "verified",
      placeholderNote: {
        en: "Official LinkedIn profile",
        ar: "الحساب الرسمي على LinkedIn",
      },
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/yehia-official",
      status: "verified",
      placeholderNote: {
        en: "Official GitHub profile",
        ar: "الحساب الرسمي على GitHub",
      },
    },
    {
      id: "youtube",
      label: "YouTube",
      url: "https://www.youtube.com/@yehia-official",
      status: "verified",
      placeholderNote: {
        en: "Official YouTube channel",
        ar: "القناة الرسمية على YouTube",
      },
    },
  ] satisfies SocialLinkItem[],
};
