
import { useEffect, useState, useCallback } from "react";
import {
  FolderKanban,
  Award,
  Code2,
  MessageCircle,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const initialStats = [
  { title: "Projects", value: 0, icon: FolderKanban, table: "projects" },
  { title: "Certificates", value: 0, icon: Award, table: "certificates" },
  { title: "Tech Stack", value: 0, icon: Code2, table: "tech_stack" },
  { title: "Comments", value: 0, icon: MessageCircle, table: "comments" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all(
        initialStats.map(async (item) => {
          const { count, error } = await supabase
            .from(item.table)
            .select("id", { count: "exact", head: true });

          if (error) {
            throw new Error(`${item.title}: ${error.message}`);
          }

          return {
            ...item,
            value: count ?? 0,
          };
        })
      );

      setStats(results);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Gagal mengambil data dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div>
      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-cyan-300">
            EndfL / OVERVIEW
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-slate-400">
            Welcome back, Administrator.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-cyan-200/15 bg-[#0B1B2B] px-4 py-3 text-sm text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-300/5 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {item.title}
                </p>

                <Icon className="text-cyan-300" size={22} />
              </div>

              <h2 className="mt-5 text-3xl font-bold text-white">
                {loading ? (
                  <span className="inline-block h-9 w-12 animate-pulse rounded bg-cyan-100/10" />
                ) : (
                  item.value
                )}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Total {item.title.toLowerCase()}
              </p>
            </div>
          );
        })}
      </div>

      {/* WELCOME CARD */}
      <div className="mt-8 rounded-2xl border border-cyan-200/10 bg-[#0B1B2B] p-6">
        <h2 className="text-lg font-semibold text-cyan-100">
          Welcome to EndfL Admin
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Manage your projects, certificates, technology stack,
          and visitor comments from this dashboard.
        </p>
      </div>
    </div>
  );
}
