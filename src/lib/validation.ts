import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(30, "Username must be at most 30 characters")
  .regex(/^[a-zA-Z0-9._-]+$/, "Username can use letters, numbers, . _ -");

export const passwordSchema = z.string().min(6, "Password must be at least 6 characters");

export const genderSchema = z.enum(["male", "female", "prefer-not-to-say"], {
  message: "Please select a gender",
});

export const registerSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
    firstName: z
      .string()
      .min(2, "First name must be at least 2 characters")
      .max(30, "First name must be at most 30 characters")
      .trim(),
    lastName: z
      .union([z.string().max(60).trim(), z.literal("")])
      .optional()
      .transform((v) => (v && v.trim() ? v : undefined)),
    nickname: z
      .union([
        z.string().min(2, "Nickname must be at least 2 characters").max(20, "Nickname must be at most 20 characters").trim(),
        z.literal(""),
      ])
      .optional()
      .transform((v) => (v && typeof v === "string" && v.trim() ? v.trim() : undefined)),
    gender: genderSchema,
    dateOfBirth: z
      .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal("")])
      .optional()
      .transform((v) => (v && v.trim() ? v : undefined)),
    avatar: z.string().min(1, "Please select an avatar"),
  })
  .refine(
    (data) => {
      if (!data.dateOfBirth) return true;
      const d = new Date(data.dateOfBirth);
      return d.getTime() < Date.now();
    },
    { message: "Date of birth must be in the past", path: ["dateOfBirth"] }
  );

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const entryUpsertSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  content: z.string().max(20000).optional().default(""),
  gratitudes: z.array(z.string().max(300)).max(10).optional().default([]),
});

