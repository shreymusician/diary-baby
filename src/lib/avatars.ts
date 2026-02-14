/**
 * Avatar manifest: paths under /avatars/{gender}/ for grid selection.
 * Avatars are stored in public/avatars/male, female, neutral.
 */

export type AvatarGender = "male" | "female" | "prefer-not-to-say";

const MALE_AVATARS = [
  "/avatars/male/1.svg",
  "/avatars/male/2.svg",
  "/avatars/male/3.svg",
  "/avatars/male/4.svg",
  "/avatars/male/5.svg",
  "/avatars/male/6.svg",
  "/avatars/male/7.svg",
  "/avatars/male/8.svg",
  "/avatars/male/9.svg",
  "/avatars/male/10.svg",
] as const;

const FEMALE_AVATARS = [
  "/avatars/female/1.svg",
  "/avatars/female/2.svg",
  "/avatars/female/3.svg",
  "/avatars/female/4.svg",
  "/avatars/female/5.svg",
  "/avatars/female/6.svg",
  "/avatars/female/7.svg",
  "/avatars/female/8.svg",
  "/avatars/female/9.svg",
  "/avatars/female/10.svg",
] as const;

const NEUTRAL_AVATARS = [
  "/avatars/neutral/1.svg",
  "/avatars/neutral/2.svg",
  "/avatars/neutral/3.svg",
  "/avatars/neutral/4.svg",
  "/avatars/neutral/5.svg",
  "/avatars/neutral/6.svg",
  "/avatars/neutral/7.svg",
  "/avatars/neutral/8.svg",
  "/avatars/neutral/9.svg",
  "/avatars/neutral/10.svg",
] as const;

export function getAvatarsForGender(gender: AvatarGender): readonly string[] {
  switch (gender) {
    case "male":
      return MALE_AVATARS;
    case "female":
      return FEMALE_AVATARS;
    case "prefer-not-to-say":
      return NEUTRAL_AVATARS;
    default:
      return NEUTRAL_AVATARS;
  }
}

export const ALL_AVATAR_PATHS = [
  ...MALE_AVATARS,
  ...FEMALE_AVATARS,
  ...NEUTRAL_AVATARS,
] as const;

export function isValidAvatarPath(path: string): boolean {
  return (ALL_AVATAR_PATHS as readonly string[]).includes(path);
}
