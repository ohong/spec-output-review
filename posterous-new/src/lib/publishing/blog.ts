import { db } from "@/lib/db";
import { posts, platformPosts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

interface BlogPublishResult {
  externalPostId: string;
  externalUrl: string;
}

export async function publishToBlog(
  postId: string,
  userId: string,
  subdomain: string,
  slug: string
): Promise<BlogPublishResult> {
  const now = new Date();

  // Update post status
  await db
    .update(posts)
    .set({
      status: "published",
      publishedAt: now,
      updatedAt: now,
    })
    .where(eq(posts.id, postId));

  const blogDomain = process.env.NEXT_PUBLIC_BLOG_DOMAIN || "posterous.app";
  const externalUrl = `${process.env.NEXT_PUBLIC_APP_URL}/blog/${subdomain}/${slug}`;

  return {
    externalPostId: postId,
    externalUrl,
  };
}
