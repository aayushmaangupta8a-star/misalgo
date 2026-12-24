import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";
import ProblemsDashboard, {
  type NormalizedProblem,
} from "@/components/ProblemsDashboard";

type ProblemRow = {
  id: number | string;
  created_at: string;
  problem_name: string | null;
  status: string | boolean | null;
  hint_taken: boolean | null;
  what_went_wrong: string | null;
};

function formatDate(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function parseStatus(status: string | boolean | null) {
  if (typeof status === "boolean") return status;
  const value = (status ?? "").trim().toLowerCase();
  if (!value) return false;
  return (
    value === "true" ||
    value === "yes" ||
    value === "done" ||
    value.includes("complete") ||
    (value.includes("solved") &&
      !value.includes("not") &&
      !value.includes("un"))
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-7 w-52 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
        <div className="h-7 w-56 rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
      </div>
      <div className="h-80 rounded-xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-[#111111]" />
    </div>
  );
}

async function ProblemsLoader() {
  await connection();

  const { data, error } = await supabase
    .from("problems")
    .select("id, created_at, problem_name, status, hint_taken, what_went_wrong")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200">
        <p className="font-medium">Could not load problems from Supabase</p>
        <p className="mt-1 font-mono text-xs">{error.message}</p>
      </div>
    );
  }

  const normalized: NormalizedProblem[] = ((data ?? []) as ProblemRow[]).map(
    (row) => ({
      id: String(row.id),
      problemName: row.problem_name?.trim() || "Untitled problem",
      isSolved: parseStatus(row.status),
      hintTaken: row.hint_taken === true,
      whatWentWrong: row.what_went_wrong?.trim() || "",
      displayDate: formatDate(row.created_at),
    })
  );

  return <ProblemsDashboard initialProblems={normalized} />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] text-zinc-900 dark:bg-[#0A0A0A] dark:text-zinc-100">
      {/* Minimal Top App Bar */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0A0A0A]/85">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m8 9-3 3 3 3" />
                <path d="m16 9 3 3-3 3" />
                <path d="m13 6-2 12" />
              </svg>
            </div>
            <span className="text-sm font-semibold tracking-tight">
              misalgo
            </span>
            <span className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
              /
            </span>
            <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
              The algorithms you missed
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            v0 · Read-only
          </span>
        </div>
      </header>

      {/* Workspace Container */}
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Suspense fallback={<TableSkeleton />}>
          <ProblemsLoader />
        </Suspense>
      </div>
    </main>
  );
}
