"use client";

import { useMemo, useState } from "react";

export type NormalizedProblem = {
  id: string;
  problemName: string;
  isSolved: boolean;
  hintTaken: boolean;
  whatWentWrong: string;
  displayDate: string;
};

type FilterKey = "all" | "solved" | "unsolved";

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "solved", label: "Solved" },
  { key: "unsolved", label: "Unsolved" },
];

export default function ProblemsDashboard({
  initialProblems,
}: {
  initialProblems: NormalizedProblem[];
}) {
  const [problems, setProblems] =
    useState<NormalizedProblem[]>(initialProblems);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");

  const dirtyIds = useMemo(() => {
    const originalMap = new Map(initialProblems.map((p) => [p.id, p]));
    const modified = new Set<string>();
    for (const p of problems) {
      const orig = originalMap.get(p.id);
      if (
        orig &&
        (orig.isSolved !== p.isSolved ||
          orig.hintTaken !== p.hintTaken ||
          orig.whatWentWrong !== p.whatWentWrong)
      ) {
        modified.add(p.id);
      }
    }
    return modified;
  }, [problems, initialProblems]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (filter === "solved" && !p.isSolved) return false;
      if (filter === "unsolved" && p.isSolved) return false;
      if (!q) return true;
      return (
        p.problemName.toLowerCase().includes(q) ||
        p.whatWentWrong.toLowerCase().includes(q)
      );
    });
  }, [problems, filter, search]);

  const toggleSolved = (id: string) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isSolved: !p.isSolved } : p))
    );
  };

  const toggleHint = (id: string) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, hintTaken: !p.hintTaken } : p))
    );
  };

  const updateNote = (id: string, value: string) => {
    setProblems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, whatWentWrong: value } : p))
    );
  };

  const resetChanges = () => {
    setProblems(initialProblems);
  };

  if (initialProblems.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-[#111111]">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          No problems found
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Add rows in your Supabase{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] dark:bg-zinc-800">
            problems
          </code>{" "}
          table, or verify your{" "}
          <code className="font-mono text-[11px]">SELECT</code> policy is
          active.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Problems
            </h2>
            <span className="rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              {filteredProblems.length}
            </span>
          </div>

          <div className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilter(opt.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {dirtyIds.size > 0 && (
            <button
              type="button"
              onClick={resetChanges}
              title="Local preview only — Supabase is read-only in v0"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {dirtyIds.size} unsaved · Reset
            </button>
          )}

          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <svg
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems..."
              className="w-full rounded-lg border border-zinc-200/90 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 dark:border-zinc-800 dark:bg-[#111111] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:ring-zinc-100/10"
            />
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-[#111111]">
        {filteredProblems.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              No matching problems.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setSearch("");
              }}
              className="mt-2.5 cursor-pointer rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200/80 bg-zinc-50/75 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                  <th className="w-[26%] px-5 py-2.5">Problem</th>
                  <th className="w-[130px] px-4 py-2.5">Status</th>
                  <th className="w-[120px] px-4 py-2.5">Hint Taken</th>
                  <th className="px-5 py-2.5">What Went Wrong</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {filteredProblems.map((problem) => {
                  const isDirty = dirtyIds.has(problem.id);
                  return (
                    <tr
                      key={problem.id}
                      className="align-top transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-900/35"
                    >
                      {/* Problem Name + Date */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                                {problem.problemName}
                              </span>
                              {isDirty && (
                                <span
                                  title="Edited locally (resets on refresh)"
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
                                />
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                              {problem.displayDate}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Status Toggle Pill */}
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleSolved(problem.id)}
                          aria-pressed={problem.isSolved}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-all active:scale-[0.98] ${
                            problem.isSolved
                              ? "border-emerald-200/90 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 dark:border-emerald-900/80 dark:bg-emerald-950/60 dark:text-emerald-400 dark:hover:bg-emerald-950"
                              : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              problem.isSolved
                                ? "bg-emerald-500"
                                : "bg-zinc-400 dark:bg-zinc-500"
                            }`}
                          />
                          {problem.isSolved ? "Solved" : "Unsolved"}
                        </button>
                      </td>

                      {/* Custom SaaS Checkbox for Hint Taken */}
                      <td className="px-4 py-3.5">
                        <label className="inline-flex cursor-pointer select-none items-center gap-2 pt-1">
                          <span className="relative flex h-4 w-4 items-center justify-center">
                            <input
                              type="checkbox"
                              checked={problem.hintTaken}
                              onChange={() => toggleHint(problem.id)}
                              aria-label={`Hint taken for ${problem.problemName}`}
                              className="peer h-4 w-4 cursor-pointer appearance-none rounded-[5px] border border-zinc-300 bg-white transition-all checked:border-zinc-900 checked:bg-zinc-900 hover:border-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 focus-visible:ring-offset-1 dark:border-zinc-700 dark:bg-zinc-900 dark:checked:border-zinc-100 dark:checked:bg-zinc-100 dark:hover:border-zinc-500 dark:focus-visible:ring-zinc-100/20"
                            />
                            <svg
                              className="pointer-events-none absolute h-3 w-3 scale-75 text-white opacity-0 transition-all peer-checked:scale-100 peer-checked:opacity-100 dark:text-zinc-950"
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.5}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                            </svg>
                          </span>
                          <span
                            className={`text-xs transition-colors ${
                              problem.hintTaken
                                ? "font-medium text-zinc-900 dark:text-zinc-100"
                                : "text-zinc-400 dark:text-zinc-500"
                            }`}
                          >
                            {problem.hintTaken ? "Yes" : "No"}
                          </span>
                        </label>
                      </td>

                      {/* Editable Typing Space for What Went Wrong */}
                      <td className="px-5 py-3">
                        <textarea
                          value={problem.whatWentWrong}
                          onChange={(e) =>
                            updateNote(problem.id, e.target.value)
                          }
                          rows={2}
                          placeholder="Write what went wrong..."
                          aria-label={`What went wrong for ${problem.problemName}`}
                          className="block w-full min-w-[260px] resize-y rounded-lg border border-zinc-200/75 bg-zinc-50/70 px-3 py-2 text-[13px] leading-relaxed text-zinc-800 placeholder:text-zinc-400 transition-all hover:border-zinc-300 hover:bg-white focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900/55 dark:text-zinc-200 dark:placeholder:text-zinc-600 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:focus:border-zinc-600 dark:focus:bg-zinc-900 dark:focus:ring-zinc-100/10"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subtle footer caption */}
      <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
        Read-only v0 preview — checkbox, status, and note edits stay in your
        browser until auth and DB writes are added in v1.
      </p>
    </div>
  );
}
