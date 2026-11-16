"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, Share2 } from "lucide-react";

export function CopyPromptBox({
  label,
  prompt,
}: {
  label: string;
  prompt: string;
}) {
  const t = useTranslations("resources");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#1A0B33] text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
        <span className="text-xs font-medium text-[#C4B5FD]">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>{t("copiedPrompt")}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("copyPrompt")}</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-slate-200">
        {prompt}
      </pre>
    </div>
  );
}

export function ShareArticleButton({ title }: { title: string }) {
  const t = useTranslations("resources");
  const [sharedFeedback, setSharedFeedback] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Fallback to clipboard copy if share sheet dismissed or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-xl border border-[#E7DFF4] bg-[#F7F3FC] px-3.5 py-2 text-xs font-medium text-[#221245] transition-colors hover:border-slate-300 hover:bg-slate-100"
    >
      {sharedFeedback ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          <span>{t("linkCopied")}</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-[#7C3AED]" aria-hidden="true" />
          <span>{t("shareGuide")}</span>
        </>
      )}
    </button>
  );
}
