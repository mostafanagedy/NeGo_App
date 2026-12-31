"use client";

import { Bell, ChevronRight, Globe, LockKeyhole, Moon, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useLocale } from "@/context/LocaleContext";
import { LOCALES, Locale } from "@/lib/i18n";

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  // The knob sits on the inline-start edge when off and the inline-end edge
  // when on, so the switch reads the same in Arabic as it does in English.
  return (
    <button
      onClick={onChange}
      role="switch"
      aria-checked={enabled}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${enabled ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-600"}`}
    >
      <span
        className="absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all"
        style={{ insetInlineStart: enabled ? "calc(100% - 1.25rem)" : "0.25rem" }}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { t, locale, setLocale, isManual } = useLocale();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [privateProfile, setPrivateProfile] = useState(false);

  const sections = [
    { icon: UserRound, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400", title: t("settings.account"), text: t("settings.accountDesc") },
    { icon: LockKeyhole, color: "text-purple-600 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-400", title: t("settings.password"), text: t("settings.passwordDesc") },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-4">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t("settings.title")}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t("settings.subtitle")}</p>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button key={section.title} className="flex w-full items-center gap-4 border-b border-gray-100 p-5 text-start last:border-0 hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-700/40">
                <span className={`rounded-xl p-2.5 ${section.color}`}><Icon className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-gray-900 dark:text-gray-100">{section.title}</span>
                  <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">{section.text}</span>
                </span>
                <ChevronRight className="h-5 w-5 text-gray-400 rtl-flip" />
              </button>
            );
          })}
        </section>

        {/* Language: the manual choice wins over the device language once made. */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <div>
              <h2 className="font-bold text-gray-900 dark:text-gray-100">{t("settings.language")}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("settings.languageDesc")}
                {isManual ? "" : ` · ${t("settings.languageDevice")}`}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {LOCALES.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code as Locale)}
                  aria-pressed={active}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                      : "border-gray-200 text-gray-700 hover:border-blue-300 dark:border-gray-600 dark:text-gray-200"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-bold text-gray-900 dark:text-gray-100">{t("settings.notifications")}</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">{t("settings.push")}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t("settings.pushDesc")}</p>
              </div>
              <Toggle enabled={pushEnabled} onChange={() => setPushEnabled(!pushEnabled)} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">{t("settings.emailUpdates")}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t("settings.emailUpdatesDesc")}</p>
              </div>
              <Toggle enabled={emailEnabled} onChange={() => setEmailEnabled(!emailEnabled)} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
            <h2 className="font-bold text-gray-900 dark:text-gray-100">{t("settings.privacy")}</h2>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-gray-800 dark:text-gray-100">{t("settings.privateProfile")}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("settings.privateProfileDesc")}</p>
            </div>
            <Toggle enabled={privateProfile} onChange={() => setPrivateProfile(!privateProfile)} />
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-indigo-500" />
            <div>
              <h2 className="font-bold text-gray-900 dark:text-gray-100">{t("settings.appearance")}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("settings.appearanceDesc")}</p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
