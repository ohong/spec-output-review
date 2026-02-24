import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, and, like } from "drizzle-orm";

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function resolveSlugCollision(
  userId: string,
  baseSlug: string
): Promise<string> {
  const existing = await db
    .select({ slug: posts.slug })
    .from(posts)
    .where(and(eq(posts.userId, userId), like(posts.slug, `${baseSlug}%`)));

  const existingSlugs = new Set(existing.map((r) => r.slug));

  if (!existingSlugs.has(baseSlug)) {
    return baseSlug;
  }

  let counter = 2;
  while (existingSlugs.has(`${baseSlug}-${counter}`)) {
    counter++;
  }
  return `${baseSlug}-${counter}`;
}
