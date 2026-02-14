import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getSession } from "@/lib/session";
import { registerSchema } from "@/lib/validation";
import { isValidAvatarPath } from "@/lib/avatars";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const {
    username,
    password,
    firstName,
    lastName,
    nickname,
    gender,
    dateOfBirth,
    avatar,
  } = parsed.data;

  if (!isValidAvatarPath(avatar)) {
    return NextResponse.json({ error: "Invalid avatar selection" }, { status: 400 });
  }

  try {
    await connectToDatabase();
  } catch (e) {
    throw e;
  }

  const existing = await User.findOne({ username }).lean();
  if (existing) {
    return NextResponse.json({ error: "Username already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    username,
    passwordHash,
    firstName,
    lastName: lastName || undefined,
    nickname: nickname || undefined,
    gender,
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
    avatar,
  });

  try {
    const session = await getSession();
    session.user = {
      id: String(user._id),
      username: user.username,
      firstName: user.firstName,
      nickname: user.nickname ?? undefined,
      avatar: user.avatar,
    };
    await session.save();
  } catch (e) {
    throw e;
  }

  return NextResponse.json({ ok: true });
}

