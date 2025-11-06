"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import MatchController from "@/components/MatchController";
import { saveToStorage } from "@/utils/helpers";

const DURATION_MS = 3 * 60 * 1000; // 3 minutes

export default function MatchPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // --- Countdown state ---
  const [remainingMs, setRemainingMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const deadlineRef = useRef(null);
  const rafRef = useRef(null);

  const pct = Math.max(0, Math.min(1, 1 - remainingMs / DURATION_MS));
  const mm = Math.floor((remainingMs / 1000) / 60);
  const ss = Math.floor((remainingMs / 1000) % 60);
  const timeLabel = `${String(mm).padStart(1, "0")}:${String(ss).padStart(2, "0")}`;

  function tick() {
    const now = new Date().getTime();
    const remaining = Math.max(0, (deadlineRef.current ?? now) - now);
    setRemainingMs(remaining);
    if (remaining <= 0) {
      setIsRunning(false);
      cancelAnimationFrame(rafRef.current);
      showToast("Time!", "3 minutes are up.");
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function startCountdown() {
    deadlineRef.current = new Date().getTime() + DURATION_MS;
    setIsRunning(true);
    setRemainingMs(DURATION_MS);
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }

  function stopCountdown() {
    setIsRunning(false);
    cancelAnimationFrame(rafRef.current);
  }

  function resetCountdown() {
    stopCountdown();
    setRemainingMs(0);
    deadlineRef.current = null;
  }

  // Allow MatchController to trigger the countdown (if it supports this prop).
  const handleTimerStartFromController = () => {
    startCountdown();
  };

  // --- Toast helper ---
  function showToast(title, message) {
    setToast({ title, message });
    setTimeout(() => setToast(null), 3000);
  }

  // --- Publish result -> leaderboard update ---
  // NOTE: You likely have leaderboard, LB_STORAGE_KEY, setLeaderboard from parent or context
  // This sample logic assumes they're present. Adjust according to your data management.

  function handlePublishResult({ teams, winner, log }) {
    // ... Your original handlePublishResult logic ...
  }

  return (
    <div className="min-h-screen w-full bg-linear-to-tr from-slate-100 via-white to-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-xl transition px-2 sm:px-0">
        <div className="mx-auto max-w-7xl h-16 flex items-center justify-between md:px-8 px-3">
          <Link href="/" className="group flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white font-bold text-lg shadow-md group-hover:scale-105 transition-all">
              RS
            </span>
            <span className="font-bold text-lg tracking-tight group-hover:text-slate-700 transition-colors">
              Robo Soccer League
            </span>
          </Link>
          <div className="flex gap-3">
            <Link
              href="/leaderboard"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-slate-900 text-white px-4 py-2 font-medium shadow-sm hover:bg-slate-800 transition"
            >
              Leaderboard
            </Link>
            <button
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 transition"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className="opacity-90"
              >
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Timer bar */}
        {(isRunning || remainingMs > 0) && (
          <div className="border-t bg-white/80 backdrop-blur">
            <div className="mx-auto max-w-7xl px-2 md:px-8 py-2">
              <div className="flex items-center justify-between gap-4">
                <div className="text-sm font-semibold text-slate-700 tracking-tight flex items-center gap-1">
                  <span role="img" aria-label="Clock">⏱️</span> Match Clock
                </div>
                <div className="font-mono text-xl tabular-nums tracking-tight">
                  {timeLabel}
                </div>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-cyan-500 to-violet-500 transition-[width] duration-150"
                  style={{ width: `${pct * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        <div className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${mobileOpen ? "" : "pointer-events-none"}`}>
          <div
            onClick={() => setMobileOpen(false)}
            className={`absolute inset-0 bg-black/30 transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
          />
          <aside
            className={`ml-auto h-full w-80 max-w-[85vw] bg-white shadow-2xl border-l absolute right-0 top-0 transition-transform duration-300 ${
              mobileOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b">
              <h2 className="font-semibold text-lg">Navigation</h2>
              <button onClick={() => setMobileOpen(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border hover:bg-slate-100 text-xl">
                ×
              </button>
            </div>
            <nav className="px-6 py-4 grid gap-3">
              <Link
                href="/leaderboard"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold shadow hover:bg-slate-800"
              >
                Leaderboard
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  isRunning ? stopCountdown() : startCountdown();
                }}
                className="px-4 py-2 rounded-lg bg-cyan-600 text-white font-semibold shadow hover:bg-cyan-800"
              >
                {isRunning ? "Pause Timer" : "Start 3:00"}
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  resetCountdown();
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 font-medium"
              >
                Reset Timer
              </button>
            </nav>
          </aside>
        </div>
      </header>

      {/* Main */}
      <main className="grow mx-auto max-w-7xl w-full px-2 md:px-8 py-8 flex flex-col gap-8">
        {/* Match Controller */}
        <div className="rounded-2xl border border-slate-200 shadow-md bg-white p-4 md:p-8">
          <MatchController
            onPublishResult={handlePublishResult}
            onTimerStart={handleTimerStartFromController}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t bg-white/90">
        <div className="mx-auto max-w-7xl px-4 md:px-8 text-center text-xs text-slate-500 tracking-wide">
          Robo Soccer League 2025 • Data stored locally in browser.
        </div>
      </footer>

      {/* Toast */}
      <div
        className={`fixed bottom-5 right-5 left-5 sm:left-auto z-100 transition-all duration-300 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        {toast && (
          <div className="max-w-xs w-full ml-auto rounded-xl border border-slate-200 bg-white shadow-2xl p-4 flex items-start gap-4">
            <div className="mt-0.5">✅</div>
            <div className="flex-1">
              <div className="font-semibold">{toast.title}</div>
              {toast.message && <div className="text-sm text-slate-600 mt-1">{toast.message}</div>}
            </div>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-800 transition">
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
