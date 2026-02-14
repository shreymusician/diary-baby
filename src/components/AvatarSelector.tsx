"use client";

import Image from "next/image";
import { getAvatarsForGender, type AvatarGender } from "@/lib/avatars";

type Props = {
  gender: AvatarGender;
  selectedAvatar: string | null;
  onSelect: (path: string) => void;
  error?: string;
};

export function AvatarSelector({ gender, selectedAvatar, onSelect, error }: Props) {
  const avatars = getAvatarsForGender(gender);

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-[color:var(--foreground)]">
        Choose your avatar ✨
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3">
        {avatars.map((path) => {
          const isSelected = selectedAvatar === path;
          return (
            <button
              key={path}
              type="button"
              onClick={() => onSelect(path)}
              aria-pressed={isSelected}
              className={`
                relative flex aspect-square w-full min-h-[44px] items-center justify-center rounded-xl border-2
                transition-all duration-200 ease-out touch-manipulation
                hover:scale-105 hover:border-pink-400 hover:shadow-md active:scale-100 active:bg-pink-50
                focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2
                ${isSelected
                  ? "border-pink-500 bg-pink-50 shadow-[0_0_0_2px_rgba(236,72,153,0.3)]"
                  : "border-pink-200 bg-white hover:bg-pink-50/50"
                }
              `}
            >
              <Image
                src={path}
                alt=""
                width={56}
                height={56}
                className="object-contain p-1"
                unoptimized
              />
              {isSelected && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-white text-xs"
                  aria-hidden
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-xs text-[color:var(--muted)]">
          Pick one — it&apos;ll show next to your greeting in the diary 💕
        </p>
      )}
    </div>
  );
}
