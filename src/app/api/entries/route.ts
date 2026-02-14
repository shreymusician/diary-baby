import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { Entry } from "@/lib/models/Entry";
import { getSession } from "@/lib/session";
import { entryUpsertSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const date = url.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Missing or invalid date" }, { status: 400 });
  }

  await connectToDatabase();
  const entry = await Entry.findOne({ userId: session.user.id, date }).lean();

  return NextResponse.json({
    ok: true,
    entry: entry
      ? {
          date: entry.date,
          content: entry.content ?? "",
          gratitudes: entry.gratitudes ?? [],
          updatedAt: entry.updatedAt,
        }
      : null,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = entryUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectToDatabase();

  const userId = new mongoose.Types.ObjectId(session.user.id);
  const { date, content, gratitudes } = parsed.data;

  const entry = await Entry.findOneAndUpdate(
    { userId, date },
    { $set: { content, gratitudes } },
    { new: true, upsert: true }
  ).lean();

  return NextResponse.json({
    ok: true,
    entry: {
      date: entry.date,
      content: entry.content ?? "",
      gratitudes: entry.gratitudes ?? [],
      updatedAt: entry.updatedAt,
    },
  });
}

