"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Locale,
  MessageKey,
  dirFor,
  isLocale,
  localeFromDevice,
  translate,
} from "@/lib/i18n";

const STORAGE_KEY = "nego_locale";

interface LocaleContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  isManual: boolean;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Start in English so the server and the first client render agree, then
  // adopt the saved choice or the device language once we are on the client.
  const [locale, setLocaleState] = useState<Locale>("en");
  const [isManual, setIsManual] = useState(false);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (isLocale(saved)) {
      setLocaleState(saved);
      setIsManual(true);
    } else {
      setLocaleState(localeFromDevice());
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dirFor(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setIsManual(true);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: dirFor(locale),
      isManual,
      t: (key, vars) => translate(locale, key, vars),
      setLocale,
    }),
    [locale, isManual, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    // A component used outside the provider still gets English rather than a crash.
    return {
      locale: "en",
      dir: "ltr",
      isManual: false,
      t: (key, vars) => translate("en", key, vars),
      setLocale: () => {},
    };
  }
  return context;
}
