"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/context/LocaleContext";

// Inlined at build time from the commit Vercel built. "dev" means a local build,
// where a version check would only be noise.
const BUILD_SHA = process.env.NEXT_PUBLIC_BUILD_SHA || "";

/**
 * A tab that has been open since before a deployment keeps running the old
 * bundle, and an old bundle can talk to a host that no longer exists. This asks
 * the deployment what it is running and offers a reload when the answer differs.
 */
export default function VersionWatcher() {
  const { t, dir } = useLocale();
  const [stale, setStale] = useState(false);

  useEffect(() => {
    if (!BUILD_SHA || BUILD_SHA === "dev") return;

    let stopped = false;

    const check = async () => {
      try {
        const res = await fetch(`/version.json?ts=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!stopped && data?.sha && data.sha !== BUILD_SHA) setStale(true);
      } catch {
        // Offline or blocked. The page has bigger problems than a stale bundle.
      }
    };

    check();
    const timer = setInterval(check, 5 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (!stale) return null;

  return (
    <div dir={dir} className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-full border border-amber-300/60 bg-[#0b1220] px-4 py-2 text-xs text-white shadow-xl">
        <span>{t("app.newVersion")}</span>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-[#FBBF24] px-3 py-1 text-[11px] font-bold text-[#0b1220]"
        >
          {t("app.reload")}
        </button>
      </div>
    </div>
  );
}
