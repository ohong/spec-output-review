import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { profiles, posts } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { buildRSSFeed } from "@/lib/rss";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subdomain: string }> }
) {
  const { subdomain } = await params;

  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.subdomain, subdomain))
    .then((rows) => rows[0]);

  if (!profile) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  const blogPosts = await db
    .select()
    .from(posts)
    .where(
      and(eq(posts.userId, profile.userId), eq(posts.status, "published"))
    )
    .orderBy(desc(posts.publishedAt))
    .limit(20);

  const rssItems = blogPosts.map((post) => ({
    title: post.title,
    slug: post.slug,
    blogContent: post.blogContent,
    seoDescription: post.seoDescription,
    publishedAt: post.publishedAt || post.createdAt,
  }));

  const rssFeed = buildRSSFeed(
    subdomain,
    profile.blogTitle,
    profile.blogDescription,
    rssItems
  );

  return new NextResponse(rssFeed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
