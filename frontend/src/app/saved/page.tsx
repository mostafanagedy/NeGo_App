"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PostCard } from "@/components/feed/PostCard";
import { apiRequest } from "@/lib/api";
import { useLocale } from "@/context/LocaleContext";

export default function SavedPage() {
  const { t } = useLocale();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const res = await apiRequest("/users/saved-posts");
      if (!alive) return;
      if (res.success) {
        setPosts(res.data || []);
      } else {
        setFailed(true);
      }
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700/50 dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t("saved.title")}</h1>
              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{t("saved.subtitle")}</p>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-400 dark:border-gray-700/50 dark:bg-gray-800">
            {t("saved.loading")}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center dark:border-gray-700/50 dark:bg-gray-800">
            <p dir="auto" className="text-sm text-gray-500 dark:text-gray-400">{t("saved.empty")}</p>
            <Link href="/" className="mt-4 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              {t("profile.backToFeed")}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => <PostCard key={post._id} post={post} />)}
          </div>
        )}

        {failed && !loading && posts.length === 0 && (
          <p dir="auto" className="text-center text-xs text-gray-400">{t("common.tryAgainMoment")}</p>
        )}
      </div>
    </AppShell>
  );
}
