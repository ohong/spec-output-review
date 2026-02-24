import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { formatContent } from "@/lib/ai/formatter";

async function getUserId(request: NextRequest): Promise<string | null> {
  return "user-placeholder";
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const post = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .then((rows) => rows[0]);

  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Re-generate AI previews
  const formatted = await formatContent(post.title, post.rawContent);

  // Update post with new previews
  await db
    .update(posts)
    .set({
      twitterContent: JSON.stringify(formatted.twitterThread),
      linkedinContent: formatted.linkedinPost,
      seoDescription: formatted.seoDescription,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));

  return NextResponse.json({
    twitterContent: formatted.twitterThread,
    linkedinContent: formatted.linkedinPost,
    seoDescription: formatted.seoDescription,
  });
}
