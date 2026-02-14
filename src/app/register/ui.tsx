"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Button, Card, Input, Label } from "@/components/ui";
import { AvatarSelector } from "@/components/AvatarSelector";
import type { AvatarGender } from "@/lib/avatars";

const GENDER_OPTIONS: { value: AvatarGender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

function formatDateForInput(d: Date | undefined): string {
  return d ? format(d, "yyyy-MM-dd") : "";
}

export function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState<AvatarGender>("male");
  const [dateOfBirth, setDateOfBirth] = useState<Date | undefined>(undefined);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // When gender changes, clear avatar so user must pick from new set
  const avatarError = useMemo(() => {
    if (avatar) return null;
    return "Please select an avatar";
  }, [avatar]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!avatar) {
      setError("Please select an avatar");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim() || undefined,
          nickname: nickname.trim() || undefined,
          gender,
          dateOfBirth: dateOfBirth ? format(dateOfBirth, "yyyy-MM-dd") : undefined,
          avatar,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err =
          typeof data?.error === "string"
            ? data.error
            : data?.error?.fieldErrors || data?.error?.formErrors
              ? [
                  ...(Array.isArray(data?.error?.formErrors) ? data.error.formErrors : []),
                  ...Object.values((data?.error?.fieldErrors as Record<string, string[]>) ?? {}).flat(),
                ].filter(Boolean).join(". ") || "Registration failed"
              : "Registration failed";
        setError(err);
        return;
      }
      router.push("/diary");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-4 sm:p-6 w-full max-w-full mx-auto">
      <form className="space-y-4 sm:space-y-6" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <div className="mt-1">
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  required
                />
              </div>
              <p className="mt-1 text-xs text-[color:var(--muted)]">
                Use 3–30 characters. Letters, numbers, . _ - 😊
              </p>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="mt-1 relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters 🧸"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-pink-500 hover:bg-pink-100 active:bg-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-300 touch-manipulation"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="firstName">First name</Label>
              <div className="mt-1">
                <Input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Your first name"
                  required
                  minLength={2}
                  maxLength={30}
                />
              </div>
              <p className="mt-1 text-xs text-[color:var(--muted)]">
                2–30 characters 💕
              </p>
            </div>

            <div>
              <Label htmlFor="lastName">Last name (optional)</Label>
              <div className="mt-1">
                <Input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Your last name"
                  maxLength={60}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="nickname">Nickname (optional)</Label>
              <div className="mt-1">
                <Input
                  id="nickname"
                  name="nickname"
                  autoComplete="nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Used in diary greeting"
                  maxLength={20}
                />
              </div>
              <p className="mt-1 text-xs text-[color:var(--muted)]">
                If set, we&apos;ll greet you by this in the diary 🌸
              </p>
            </div>

            <div>
              <Label>Gender</Label>
              <div className="mt-2 flex flex-wrap gap-2 sm:gap-3">
                {GENDER_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-pink-200 bg-white px-3 py-2.5 min-h-[44px] text-sm transition-colors has-[:checked]:border-pink-500 has-[:checked]:bg-pink-50 hover:border-pink-300 active:bg-pink-50 touch-manipulation"
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={opt.value}
                      checked={gender === opt.value}
                      onChange={() => {
                        setGender(opt.value);
                        setAvatar(null);
                      }}
                      className="h-4 w-4 min-w-4 border-pink-300 text-pink-600 focus:ring-pink-400"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="dateOfBirth">Date of birth (optional)</Label>
              <div className="mt-1">
                <input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  value={formatDateForInput(dateOfBirth)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setDateOfBirth(v ? new Date(v) : undefined);
                  }}
                  max={format(new Date(), "yyyy-MM-dd")}
                  className="h-11 min-h-[44px] w-full rounded-xl border border-pink-200 bg-white px-3 text-base sm:text-sm outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-200/50 touch-manipulation"
                />
              </div>
              <p className="mt-1 text-xs text-[color:var(--muted)]">
                Must be in the past 📅
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <AvatarSelector
              gender={gender}
              selectedAvatar={avatar}
              onSelect={setAvatar}
              error={avatarError ?? undefined}
            />
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-pink-200 bg-pink-50 px-3 py-2 text-sm text-pink-800" role="alert">
            {error}
          </div>
        ) : null}

        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? "Creating… ✨" : "Create account 🎀"}
        </Button>
      </form>
    </Card>
  );
}
