"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  ShoppingBag,
  UsersRound,
  CalendarDays,
  Search,
  Loader2,
  ShieldAlert,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";

type Section = "overview" | "users" | "posts" | "comments" | "listings" | "groups" | "events";

const SECTIONS: { key: Section; label: string; icon: React.ElementType }[] = [
  { key: "overview", label: "admin.overview", icon: LayoutDashboard },
  { key: "users", label: "admin.users", icon: Users },
  { key: "posts", label: "admin.posts", icon: FileText },
  { key: "comments", label: "admin.comments", icon: MessageSquare },
  { key: "listings", label: "admin.listings", icon: ShoppingBag },
  { key: "groups", label: "admin.groups", icon: UsersRound },
  { key: "events", label: "admin.events", icon: CalendarDays },
];

interface Row {
  _id: string;
  [key: string]: any;
}

interface Counts {
  users: number;
  posts: number;
  comments: number;
  listings: number;
  groups: number;
  events: number;
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const { t } = useLocale();
  const [section, setSection] = useState<Section>("overview");
  const [counts, setCounts] = useState<Counts | null>(null);
  const [newestUsers, setNewestUsers] = useState<Row[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState<{ row: Row; label: string } | null>(null);
  // The server decides who may open the dashboard, so the page asks it instead
  // of trusting a role that may not be in the local session.
  const [denied, setDenied] = useState(false);

  const loadOverview = useCallback(async () => {
    const res = await apiRequest("/admin/overview");
    if (res.success) {
      setCounts(res.counts);
      setNewestUsers(res.newestUsers || []);
    } else if (/administrator/i.test(res.message || "")) {
      setDenied(true);
    } else {
      setError(res.message || "We couldn't load the overview.");
    }
  }, []);

  const loadSection = useCallback(async () => {
    if (section === "overview") return;
    setBusy(true);
    setError("");
    const query = new URLSearchParams({ page: String(page) });
    if (search.trim()) query.set("search", search.trim());
    const res = await apiRequest(`/admin/${section}?${query.toString()}`);
    setBusy(false);
    if (res.success) {
      setRows(res.items || []);
      setPages(res.pages || 1);
      setTotal(res.total || 0);
    } else if (/administrator/i.test(res.message || "")) {
      setDenied(true);
    } else {
      setRows([]);
      setError(res.message || "We couldn't load that list.");
    }
  }, [section, page, search]);

  useEffect(() => {
    if (!user) return;
    if (section === "overview") {
      void loadOverview();
    } else {
      void loadSection();
    }
  }, [user, section, loadOverview, loadSection]);

  const sectionLabel = useMemo(
    () => t((SECTIONS.find((item) => item.key === section)?.label || "admin.overview") as any),
    [section, t],
  );

  const describe = (row: Row): string => {
    if (section === "users") return `${row.firstName ?? ""} ${row.lastName ?? ""} (@${row.username ?? "unknown"})`;
    if (section === "posts") return (row.content || "").slice(0, 60) || "Post";
    if (section === "comments") return (row.text || row.content || "").slice(0, 60) || "Comment";
    if (section === "listings") return row.title || "Listing";
    if (section === "groups") return row.name || "Group";
    if (section === "events") return row.title || "Event";
    return "this item";
  };

  const remove = async () => {
    if (!confirming) return;
    const { row } = confirming;
    setBusy(true);
    const res = await apiRequest(`/admin/${section}/${row._id}`, { method: "DELETE" });
    setBusy(false);
    setConfirming(null);
    if (res.success) {
      setNotice(res.message || "Deleted.");
      void loadSection();
      void loadOverview();
    } else {
      setError(res.message || "That didn't work. Please try again.");
    }
  };

  const setRole = async (row: Row, role: "admin" | "user") => {
    setBusy(true);
    const res = await apiRequest(`/admin/users/${row._id}/role`, { method: "PATCH", body: { role } });
    setBusy(false);
    if (res.success) {
      setNotice(res.message || "Role updated.");
      void loadSection();
    } else {
      setError(res.message || "That didn't work.");
    }
  };

  const setSuspended = async (row: Row, suspended: boolean) => {
    setBusy(true);
    const res = await apiRequest(`/admin/users/${row._id}/suspend`, {
      method: "PATCH",
      body: { suspended },
    });
    setBusy(false);
    if (res.success) {
      setNotice(res.message || "Account updated.");
      void loadSection();
    } else {
      setError(res.message || "That didn't work.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user || denied) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl dark:border-gray-700 dark:bg-gray-800">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">
            <ShieldAlert size={26} />
          </div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">{t("admin.deniedTitle")}</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {t("admin.deniedBody")}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {t("admin.backToFeed")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-3 py-4 lg:flex-row lg:px-6">
        <aside className="lg:w-56 lg:shrink-0">
          <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Admin</p>
            <nav className="flex gap-1 overflow-x-auto lg:flex-col">
              {SECTIONS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSection(key);
                    setPage(1);
                    setSearch("");
                    setNotice("");
                    setError("");
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    section === key
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                      : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/40"
                  }`}
                >
                  <Icon size={16} />
                  {t(label as any)}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{sectionLabel}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {section === "overview" ? t("admin.overviewSub") : `${total}`}
              </p>
            </div>
            <Link href="/" className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400">
              {t("admin.backToFeed")}
            </Link>
          </header>

          {notice && (
            <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              {notice}
            </div>
          )}
          {error && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          {section === "overview" && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {counts &&
                  (Object.keys(counts) as (keyof Counts)[]).map((key) => (
                    <div
                      key={key}
                      className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{key}</p>
                      <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{counts[key]}</p>
                    </div>
                  ))}
              </div>

              <h2 className="mt-6 mb-2 text-sm font-bold uppercase tracking-wide text-gray-400">{t("admin.newest")}</h2>
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                {newestUsers.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-gray-500 dark:text-gray-400">No accounts yet.</p>
                ) : (
                  <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                    {newestUsers.map((item) => (
                      <li key={item._id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {item.firstName} {item.lastName}{" "}
                            <span className="font-normal text-gray-400">@{item.username}</span>
                          </p>
                          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{item.email}</p>
                        </div>
                        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          {item.role === "admin" ? "admin" : "user"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {section !== "overview" && (
            <>
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
                <Search size={16} className="text-gray-400" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder={t("admin.search", { section: t(`admin.${section}` as any) })}
                  className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-100"
                />
                {busy && <Loader2 size={16} className="animate-spin text-blue-600" />}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                {rows.length === 0 && !busy ? (
                  <p className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                    Nothing here yet{search ? " for that search" : ""}.
                  </p>
                ) : (
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-400 dark:bg-gray-900/40">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{sectionLabel}</th>
                        <th className="px-4 py-3 font-semibold">Details</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {rows.map((row) => (
                        <tr key={row._id}>
                          <td className="max-w-[280px] px-4 py-3 text-gray-900 dark:text-gray-100">
                            <span className="line-clamp-2">{describe(row)}</span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                            {section === "users" && (
                              <div className="flex flex-col gap-1">
                                <span>{row.email}</span>
                                <span>
                                  {row.role === "admin" ? "admin" : "user"}
                                  {row.suspended ? " · suspended" : ""}
                                </span>
                              </div>
                            )}
                            {section === "posts" && row.author && (
                              <span>by @{row.author.username}</span>
                            )}
                            {section === "comments" && row.author && <span>by @{row.author.username}</span>}
                            {section === "listings" && row.price !== undefined && <span>{row.price}</span>}
                            {(section === "groups" || section === "events") && row.description && (
                              <span className="line-clamp-2">{row.description}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {section === "users" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setRole(row, row.role === "admin" ? "user" : "admin")}
                                    className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700/40"
                                  >
                                    {row.role === "admin" ? t("admin.makeUser") : t("admin.makeAdmin")}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSuspended(row, !row.suspended)}
                                    className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700/40"
                                  >
                                    {row.suspended ? t("admin.unsuspend") : t("admin.suspend")}
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => setConfirming({ row, label: describe(row) })}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300"
                              >
                                <Trash2 size={13} />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Page {page} of {pages}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 disabled:opacity-40 dark:border-gray-600 dark:text-gray-200"
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pages}
                    onClick={() => setPage((value) => Math.min(pages, value + 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 disabled:opacity-40 dark:border-gray-600 dark:text-gray-200"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-800">
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{t("admin.deleteTitle")}</h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              <span dir="auto">&ldquo;{confirming.label}&rdquo;</span>
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirming(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-200"
              >
                {t("admin.keepIt")}
              </button>
              <button
                type="button"
                onClick={remove}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                {t("common.delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
