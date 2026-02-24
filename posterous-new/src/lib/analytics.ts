import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, sql, and, gte, desc } from "drizzle-orm";
import type { AnalyticsSummary } from "@/types";

export async function incrementViewCount(postId: string): Promise<void> {
  // Fire-and-forget view count increment
  db.update(posts)
    .set({ viewCount: sql`${posts.viewCount} + 1` })
    .where(eq(posts.id, postId))
    .catch(() => {
      // Silently fail — view counts are best-effort
    });
}

export async function getAnalyticsSummary(
  userId: string
): Promise<AnalyticsSummary> {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const allPosts = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      status: posts.status,
      viewCount: posts.viewCount,
      createdAt: posts.createdAt,
    })
    .from(posts)
    .where(eq(posts.userId, userId));

  const totalPosts = allPosts.length;
  const publishedPosts = allPosts.filter((p) => p.status === "published").length;
  const totalViews = allPosts.reduce((sum, p) => sum + p.viewCount, 0);
  const postsThisWeek = allPosts.filter(
    (p) => p.createdAt >= oneWeekAgo
  ).length;

  const topPosts = allPosts
    .filter((p) => p.status === "published")
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      title: p.title,
      viewCount: p.viewCount,
      slug: p.slug,
    }));

  return {
    totalPosts,
    publishedPosts,
    totalViews,
    postsThisWeek,
    topPosts,
  };
}
