import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type SessionUser = {
  id: string;
  username: string;
  firstName: string;
  nickname?: string;
  avatar: string;
};

export type SessionData = {
  user?: SessionUser;
};

const sessionOptions: SessionOptions = {
  cookieName: "diarybaby_session",
  password: (() => {
    const secret = process.env.SESSION_SECRET;
    if (!secret) {
      throw new Error("Missing SESSION_SECRET environment variable");
    }
    return secret;
  })(),
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  // App Router compatible API: uses Next.js cookies() store
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

