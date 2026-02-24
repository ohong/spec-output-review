import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { formatContent } from "@/lib/ai/formatter";
import { generateSlug, resolveSlugCollision } from "@/lib/slug";
import { z } from "zod";

// Placeholder: in production, get user from session
async function getUserId(request: NextRequest): Promise<string | null> {
  // In production, this would read the Better Auth session
  return "user-placeholder";
}

const createPostSchema = z.object({
  title: z.string().min(1),
  rawContent: z.string().min(1),
  publishTwitter: z.boolean().optional().default(true),
  publishLinkedin: z.boolean().optional().default(true),
  publishBlog: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  const conditions = [eq(posts.userId, userId)];
  if (status) {
    conditions.push(eq(posts.status, status));
  }

  const [results, countResult] = await Promise.all([
    db
      .select()
      .from(posts)
      .where(and(...conditions))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(and(...conditions)),
  ]);

  return NextResponse.json({
    posts: results,
    total: Number(countResult[0]?.count || 0),
    page,
  });
}

export async function POST(request: NextRequest) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { title, rawContent, publishTwitter, publishLinkedin, publishBlog } =
    parsed.data;

  // Generate slug
  const baseSlug = generateSlug(title);
  const slug = await resolveSlugCollision(userId, baseSlug);

  // Format with AI
  const formatted = await formatContent(title, rawContent);

  // Create post
  const [post] = await db
    .insert(posts)
    .values({
      userId,
      title,
      slug,
      rawContent,
      blogContent: rawContent,
      twitterContent: JSON.stringify(formatted.twitterThread),
      linkedinContent: formatted.linkedinPost,
      seoDescription: formatted.seoDescription,
      status: "pending_review",
      source: "web",
      publishTwitter,
      publishLinkedin,
      publishBlog,
    })
    .returning();

  return NextResponse.json(
    { id: post.id, slug: post.slug, status: post.status },
    { status: 201 }
  );
}
