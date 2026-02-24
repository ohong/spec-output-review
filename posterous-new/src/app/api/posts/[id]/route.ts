import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, platformPosts, postMedia, clickEvents } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { generateSlug, resolveSlugCollision } from "@/lib/slug";
import { deleteFromR2 } from "@/lib/storage/r2";
import { z } from "zod";

async function getUserId(request: NextRequest): Promise<string | null> {
  return "user-placeholder";
}

export async function GET(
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

  const [postPlatforms, media] = await Promise.all([
    db.select().from(platformPosts).where(eq(platformPosts.postId, id)),
    db.select().from(postMedia).where(eq(postMedia.postId, id)),
  ]);

  return NextResponse.json({
    ...post,
    platformPosts: postPlatforms,
    postMedia: media,
  });
}

const updatePostSchema = z.object({
  title: z.string().optional(),
  rawContent: z.string().optional(),
  blogContent: z.string().optional(),
  twitterContent: z.string().optional(),
  linkedinContent: z.string().optional(),
  publishTwitter: z.boolean().optional(),
  publishLinkedin: z.boolean().optional(),
  publishBlog: z.boolean().optional(),
  status: z.enum(["draft", "pending_review"]).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = updatePostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };

  if (parsed.data.title !== undefined) {
    updateData.title = parsed.data.title;
    const baseSlug = generateSlug(parsed.data.title);
    updateData.slug = await resolveSlugCollision(userId, baseSlug);
  }
  if (parsed.data.rawContent !== undefined)
    updateData.rawContent = parsed.data.rawContent;
  if (parsed.data.blogContent !== undefined)
    updateData.blogContent = parsed.data.blogContent;
  if (parsed.data.twitterContent !== undefined)
    updateData.twitterContent = parsed.data.twitterContent;
  if (parsed.data.linkedinContent !== undefined)
    updateData.linkedinContent = parsed.data.linkedinContent;
  if (parsed.data.publishTwitter !== undefined)
    updateData.publishTwitter = parsed.data.publishTwitter;
  if (parsed.data.publishLinkedin !== undefined)
    updateData.publishLinkedin = parsed.data.publishLinkedin;
  if (parsed.data.publishBlog !== undefined)
    updateData.publishBlog = parsed.data.publishBlog;
  if (parsed.data.status !== undefined)
    updateData.status = parsed.data.status;

  const [updated] = await db
    .update(posts)
    .set(updateData)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Delete R2 objects
  const media = await db
    .select()
    .from(postMedia)
    .where(eq(postMedia.postId, id));

  for (const m of media) {
    try {
      await deleteFromR2(m.r2Key);
    } catch {
      // Best-effort cleanup
    }
  }

  // Delete associated records (cascade should handle most, but explicit for safety)
  await db.delete(clickEvents).where(eq(clickEvents.postId, id));
  await db.delete(platformPosts).where(eq(platformPosts.postId, id));
  await db.delete(postMedia).where(eq(postMedia.postId, id));
  await db
    .delete(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)));

  return new NextResponse(null, { status: 204 });
}
