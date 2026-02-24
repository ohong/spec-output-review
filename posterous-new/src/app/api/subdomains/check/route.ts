import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const RESERVED_SUBDOMAINS = [
  "www",
  "api",
  "blog",
  "post",
  "admin",
  "app",
  "mail",
  "rss",
  "static",
  "cdn",
  "help",
  "support",
  "status",
  "about",
  "team",
  "pricing",
  "login",
  "signup",
  "dashboard",
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug")?.toLowerCase();

  if (!slug) {
    return NextResponse.json(
      { error: "Missing slug parameter" },
      { status: 400 }
    );
  }

  // Check reserved words
  if (RESERVED_SUBDOMAINS.includes(slug)) {
    return NextResponse.json({ available: false });
  }

  // Check database
  const existing = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.subdomain, slug))
    .then((rows) => rows[0]);

  return NextResponse.json({ available: !existing });
}
