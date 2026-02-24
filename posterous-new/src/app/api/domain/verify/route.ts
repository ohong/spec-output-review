import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { promises as dns } from "dns";

async function getUserId(request: NextRequest): Promise<string | null> {
  return "user-placeholder";
}

export async function POST(request: NextRequest) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .then((rows) => rows[0]);

  if (!profile || !profile.customDomain) {
    return NextResponse.json(
      { error: "No custom domain configured" },
      { status: 400 }
    );
  }

  const expectedTarget = `${profile.subdomain}.posterous.app`;

  try {
    const records = await dns.resolveCname(profile.customDomain);
    const verified = records.some(
      (record) =>
        record.toLowerCase() === expectedTarget.toLowerCase() ||
        record.toLowerCase() === `${expectedTarget}.`
    );

    if (verified) {
      await db
        .update(profiles)
        .set({ customDomainVerified: true, updatedAt: new Date() })
        .where(eq(profiles.userId, userId));

      return NextResponse.json({ verified: true });
    }

    return NextResponse.json({ verified: false });
  } catch {
    return NextResponse.json({ verified: false });
  }
}
