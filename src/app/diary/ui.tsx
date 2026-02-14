"use client";

import "react-day-picker/style.css";
import { DayPicker } from "react-day-picker";
import { format, startOfToday } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Textarea } from "@/components/ui";

type Props = { username: string; displayName: string; avatar: string };

type Entry = {
  date: string;
  content: string;
  gratitudes?: string[];
  updatedAt?: string;
};

type Mood = "very-happy" | "happy" | "neutral" | "sad" | "very-sad";

const MOOD_STORAGE_PREFIX = "diarybaby:mood:";

function moodStorageKey(date: string) {
  return `${MOOD_STORAGE_PREFIX}${date}`;
}

function toISODate(d: Date) {
  return format(d, "yyyy-MM-dd");
}

export default function DiaryClient({ username, displayName, avatar }: Props) {
  const [selected, setSelected] = useState<Date>(startOfToday());
  const selectedISO = useMemo(() => toISODate(selected), [selected]);

  const [content, setContent] = useState("");
  const [gratitudes, setGratitudes] = useState<string[]>(Array(10).fill(""));
  const [showGratitudes, setShowGratitudes] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);

  const filledGratitudes = useMemo(
    () => gratitudes.filter((g) => g.trim().length > 0).length,
    [gratitudes]
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      // Reset UI for the newly selected day
      setShowGratitudes(false);
      setStatus("loading");
      setMessage(null);
      try {
        const res = await fetch(`/api/entries?date=${encodeURIComponent(selectedISO)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Failed to load");
        const entry: Entry | null = data.entry ?? null;
        if (!cancelled) {
          setContent(entry?.content ?? "");
          setGratitudes(
            Array.from({ length: 10 }, (_, i) => entry?.gratitudes?.[i] ?? "")
          );
          setStatus("idle");
        }
      } catch (e: any) {
        if (!cancelled) {
          setStatus("error");
          setMessage(e?.message ?? "Failed to load entry");
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [selectedISO]);

  // Load stored mood for this date, if any (one mood per day).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(moodStorageKey(selectedISO)) as Mood | null;
    setMood(stored);
  }, [selectedISO]);

  function handleSelectMood(next: Mood) {
    setMood(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(moodStorageKey(selectedISO), next);
    }
  }

  async function save() {
    setStatus("saving");
    setMessage(null);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedISO, content, gratitudes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Failed to save");
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 900);
    } catch (e: any) {
      setStatus("error");
      setMessage(e?.message ?? "Save failed");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-4 py-4 sm:py-6 md:py-8 overflow-x-hidden">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
          <div className="sakura-glass-header relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-full">
            <img
              src={avatar}
              alt=""
              className="h-full w-full object-contain"
            />
          </div>
          <div className="sakura-glass-header rounded-2xl px-3 py-2 min-w-0">
            <div className="font-display font-extrabold tracking-tight text-pink-700 responsive-title">DiaryBaby 🌸</div>
            <div className="mt-0.5 sm:mt-1 text-sm text-[color:var(--muted)] truncate">
              Welcome, <span className="font-semibold text-pink-800">{displayName}</span> 💕
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={logout} className="w-full sm:w-auto min-h-[44px] touch-manipulation active:bg-pink-100">
          Logout 👋
        </Button>
      </header>

      <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Card className="p-4 sm:p-5 lg:self-start">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm sm:text-base font-semibold text-pink-800">Pick a day 📅</div>
            <div className="text-xs sm:text-sm text-[color:var(--muted)] shrink-0">{selectedISO}</div>
          </div>
          <div className="mt-3 rounded-2xl border border-pink-100 bg-pink-50/40 p-2 sm:p-3 overflow-x-auto overflow-y-hidden">
            <DayPicker
              mode="single"
              selected={selected}
              onSelect={(d) => d && setSelected(d)}
              weekStartsOn={1}
            />
          </div>
          <div className="mt-3 text-xs text-[color:var(--muted)]">
            Tip 💡: each day has its own entry. Switching days loads/saves separately.
          </div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-sm sm:text-base font-semibold text-pink-800">Your entry 📝</div>
              <div className="text-xs text-[color:var(--muted)]">
                {status === "loading"
                  ? "Loading… ⏳"
                  : status === "saving"
                    ? "Saving… 💾"
                    : status === "saved"
                      ? "Saved ✅"
                      : " "}
              </div>
            </div>
            <Button onClick={save} disabled={status === "loading" || status === "saving"} className="w-full sm:w-auto min-h-[44px] touch-manipulation active:scale-[0.98]">
              Save
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-pink-100 bg-pink-50/60 p-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
              <div className="text-sm font-semibold text-pink-800">Today&apos;s mood</div>
              <div className="text-[11px] text-[color:var(--muted)]">
                Choose the emoji that best fits your day.
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between gap-1 sm:gap-2 flex-wrap">
              {[
                { id: "very-happy", emoji: "🥰", label: "Very happy" },
                { id: "happy", emoji: "😊", label: "Happy" },
                { id: "neutral", emoji: "😐", label: "Neutral" },
                { id: "sad", emoji: "😔", label: "Sad" },
                { id: "very-sad", emoji: "😢", label: "Very sad" },
              ].map((option) => {
                const isActive = mood === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectMood(option.id as Mood)}
                    aria-pressed={isActive}
                    className={`flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border text-xl transition-all touch-manipulation active:scale-95 ${
                      isActive
                        ? "border-pink-500 bg-pink-600 text-white shadow-[0_0_0_2px_rgba(255,247,251,0.9)]"
                        : "border-pink-200 bg-white text-pink-700 hover:border-pink-400 hover:bg-pink-50"
                    }`}
                    title={option.label}
                  >
                    <span aria-hidden="true">{option.emoji}</span>
                    <span className="sr-only">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write what happened today… 💭"
              className="min-h-24 resize-none"
            />
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowGratitudes((v) => !v)}
              className="flex w-full items-center justify-between rounded-md border border-pink-200 bg-pink-50 px-3 py-3 min-h-[44px] text-sm font-semibold text-pink-800 transition-colors hover:bg-pink-100 active:bg-pink-200 touch-manipulation"
            >
              <span>Today&apos;s 10 gratitudes 🌈</span>
              <span className="flex items-center gap-2 text-xs text-[color:var(--muted)]">
                <span>
                  {filledGratitudes}/10 filled
                </span>
                <span aria-hidden="true">{showGratitudes ? "▴" : "▾"}</span>
              </span>
            </button>

            <div
              className={`gratitudes-collapse mt-1 ${
                showGratitudes ? "gratitudes-open" : "gratitudes-closed"
              }`}
            >
              <div
                className={`mt-2 space-y-2 ${
                  showGratitudes ? "gratitudes-items-open" : ""
                }`}
              >
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="gratitude-item flex items-center gap-2"
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <span className="w-5 shrink-0 text-xs text-[color:var(--muted)]">{i + 1}.</span>
                    <input
                      className="flex-1 min-w-0 min-h-[44px] rounded-md border border-pink-200 bg-white px-3 py-2 text-base sm:text-sm touch-manipulation"
                      value={gratitudes[i] ?? ""}
                      onChange={(e) => {
                        const next = [...gratitudes];
                        next[i] = e.target.value;
                        setGratitudes(next);
                      }}
                      placeholder="I am grateful for… 💖"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {message ? (
            <div className="mt-3 rounded-xl border border-pink-200 bg-pink-50 px-3 py-2 text-sm text-pink-800">
              {message}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

