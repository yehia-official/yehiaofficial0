"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/admin/auth/session", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { ok?: boolean };
        if (active && data.ok) router.replace("/admin");
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [router]);

  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [language, isArabic]);
  const copy = isArabic
    ? {
        eyebrow: "مساحة خاصة وآمنة",
        title: "مرحباً بعودتك",
        description: "سجّل الدخول لمتابعة طلبات التواصل والشراكات المؤسسية.",
        email: "البريد الإلكتروني",
        emailPlaceholder: "name@company.com",
        password: "كلمة المرور",
        passwordPlaceholder: "أدخل كلمة المرور",
        submit: "تسجيل الدخول",
        submitting: "جارٍ التحقق...",
        back: "العودة للموقع",
        secure: "اتصال آمن • دخول للمصرّح لهم فقط",
        language: "English",
        invalid: "بيانات الدخول غير صحيحة. راجع البريد وكلمة المرور وحاول مرة أخرى.",
        denied: "هذا الحساب غير مُصرّح له بالوصول إلى لوحة الإدارة.",
        limited: "محاولات دخول كثيرة. حاول مرة أخرى بعد 15 دقيقة.",
        setup: "لوحة الإدارة غير مُهيأة بعد. راجع إعدادات Supabase وADMIN_EMAILS.",
        unavailable: "تعذّر الاتصال بخدمة الدخول. حاول مرة أخرى لاحقاً.",
        request: "تعذّر التحقق من الطلب.",
      }
    : {
        eyebrow: "Private & secure workspace",
        title: "Welcome back",
        description: "Sign in to manage contact and institutional partnership inquiries.",
        email: "Email address",
        emailPlaceholder: "name@company.com",
        password: "Password",
        passwordPlaceholder: "Enter your password",
        submit: "Sign in",
        submitting: "Verifying...",
        back: "Back to website",
        secure: "Secure connection • Authorized administrators only",
        language: "العربية",
        invalid: "The email or password is incorrect. Please try again.",
        denied: "This account is not authorized to access the admin workspace.",
        limited: "Too many sign-in attempts. Try again in 15 minutes.",
        setup: "Admin sign-in is not configured. Check Supabase and ADMIN_EMAILS.",
        unavailable: "The sign-in service is unavailable. Please try again later.",
        request: "We could not verify this request.",
      };

  const errorMessage = (code: string): string => {
    switch (code) {
      case "invalid_credentials":
        return copy.invalid;
      case "admin_access_denied":
      case "forbidden":
        return copy.denied;
      case "rate_limited":
        return copy.limited;
      case "admin_auth_not_configured":
      case "admin_auth_not_ready":
        return copy.setup;
      case "request_rejected":
        return copy.request;
      default:
        return copy.unavailable;
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(errorMessage(data.error ?? "unavailable"));
        return;
      }

      setPassword("");
      router.replace("/admin");
      router.refresh();
    } catch {
      setError(copy.unavailable);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#100720] px-4 py-12 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            "radial-gradient(60% 55% at 10% 100%, rgba(224,85,155,.28), transparent 70%), radial-gradient(55% 55% at 100% 0%, rgba(124,58,237,.34), transparent 70%)",
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-size-[54px_54px] opacity-30" />

      <section className="relative w-full max-w-md">
        <div className="mb-7 flex items-center justify-between">
          <Link
            href="/ar"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 transition hover:text-white"
          >
            {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            {copy.back}
          </Link>
          <button
            type="button"
            onClick={() => setLanguage(isArabic ? "en" : "ar")}
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80 transition hover:border-white/35 hover:bg-white/10"
          >
            {copy.language}
          </button>
        </div>

        <div className="rounded-[30px] border border-white/12 bg-[#1a1030]/90 p-7 shadow-[0_30px_100px_rgba(0,0,0,.35)] backdrop-blur-xl sm:p-9">
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-violet-200">
              <ShieldCheck size={26} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[.22em] text-violet-200/80">
                YH. / ADMIN
              </p>
              <p className="mt-1 text-xs font-medium text-white/45">{copy.eyebrow}</p>
            </div>
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-[34px]">
            {copy.title}
          </h1>
          <p className="mt-3 text-sm leading-7 text-white/60">{copy.description}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-bold text-white/85">
                {copy.email}
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                maxLength={180}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={copy.emailPlaceholder}
                className="w-full rounded-2xl border border-white/12 bg-[#10091d] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-violet-400/80 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-bold text-white/85">
                {copy.password}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="w-full rounded-2xl border border-white/12 bg-[#10091d] px-4 py-3.5 pe-12 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-violet-400/80 focus:ring-4 focus:ring-violet-500/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-white/40 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm leading-6 text-rose-100"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !email.trim() || !password}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 text-sm font-black text-white shadow-[0_12px_30px_rgba(124,58,237,.25)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={16} />
              {submitting ? copy.submitting : copy.submit}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs font-medium text-white/35">
          {copy.secure}
        </p>
      </section>
    </main>
  );
}
