import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { username, password } = parsed.data;

  await connectToDatabase();
  const user = await User.findOne({ username });
  if (!user) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
  }

  const u = user as { firstName?: string; nickname?: string; avatar?: string };
  const session = await getSession();
  session.user = {
    id: String(user._id),
    username: user.username,
    firstName: u.firstName ?? user.username,
    nickname: u.nickname,
    avatar: u.avatar ?? "/avatars/neutral/1.svg",
  };
  await session.save();

  return NextResponse.json({ ok: true });
}

