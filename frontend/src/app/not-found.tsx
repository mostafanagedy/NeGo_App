"use client";

import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f0f2f5] px-4 dark:bg-[#18191a]">
      {/* Two soft blobs that drift, so the page feels alive rather than broken. */}
      <div className="pointer-events-none absolute -top-24 -start-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl motion-safe:animate-[drift_14s_ease-in-out_infinite]" />
      <div className="pointer-events-none absolute -bottom-24 -end-24 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl motion-safe:animate-[drift_18s_ease-in-out_infinite_reverse]" />

      <div className="relative w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="motion-safe:animate-[float_5s_ease-in-out_infinite] text-6xl font-black tracking-tight text-blue-600 dark:text-blue-400">
          {t("notFound.code")}
        </div>

        <h1 dir="auto" className="mt-4 text-lg font-bold text-gray-900 dark:text-gray-100">
          {t("notFound.title")}
        </h1>
        <p dir="auto" className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {t("notFound.body")}
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          {t("notFound.home")}
        </Link>
        <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">{t("notFound.homeHint")}</p>

        <Link
          href="/"
          className="mt-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-gray-500 transition hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          {t("notFound.feed")}
        </Link>
      </div>
    </div>
  );
}
