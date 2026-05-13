import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { notes } from "@/db/schema";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))
    .orderBy(desc(notes.createdAt));

  return NextResponse.json({ notes: rows });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { body?: unknown } | null;
  const text = typeof body?.body === "string" ? body.body.trim() : "";

  if (!text) {
    return NextResponse.json({ error: "body must be a non-empty string" }, { status: 400 });
  }
  if (text.length > 4000) {
    return NextResponse.json({ error: "body too long (max 4000 chars)" }, { status: 400 });
  }

  const [created] = await db.insert(notes).values({ userId, body: text }).returning();
  return NextResponse.json({ note: created }, { status: 201 });
}
