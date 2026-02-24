import { db } from "@/lib/db";
import { profiles, posts } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { PublicBlogHeader } from "@/components/layout/PublicBlogHeader";
import { PostCard } from "@/components/posts/PostCard";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

interface BlogIndexProps {
  params: Promise<{ subdomain: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({
  params,
}: BlogIndexProps): Promise<Metadata> {
  const { subdomain } = await params;
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.subdomain, subdomain))
    .then((rows) => rows[0]);

  if (!profile) return { title: "Blog not found" };

  return {
    title: profile.blogTitle,
    description: profile.blogDescription || `${profile.blogTitle} - powered by Posterous`,
    alternates: {
      types: {
        "application/rss+xml": `/blog/${subdomain}/rss.xml`,
      },
    },
  };
}

export default async function BlogIndex({ params, searchParams }: BlogIndexProps) {
  const { subdomain } = await params;
  const { page: pageParam } = await searchParams;

  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.subdomain, subdomain))
    .then((rows) => rows[0]);

  if (!profile) {
    notFound();
  }

  const page = parseInt(pageParam || "1");
  const limit = 10;
  const offset = (page - 1) * limit;

  const blogPosts = await db
    .select()
    .from(posts)
    .where(
      and(eq(posts.userId, profile.userId), eq(posts.status, "published"))
    )
    .orderBy(desc(posts.publishedAt))
    .limit(limit)
    .offset(offset);

  return (
    <div className="min-h-screen">
      <PublicBlogHeader blogTitle={profile.blogTitle} subdomain={subdomain} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        {profile.blogDescription && (
          <p className="mb-8 text-[var(--muted-foreground)]">
            {profile.blogDescription}
          </p>
        )}
        {blogPosts.length === 0 ? (
          <p className="py-12 text-center text-[var(--muted-foreground)]">
            No posts yet
          </p>
        ) : (
          <div>
            {blogPosts.map((post) => (
              <PostCard
                key={post.id}
                title={post.title}
                excerpt={post.blogContent.slice(0, 160)}
                publishedAt={post.publishedAt || post.createdAt}
                slug={post.slug}
                subdomain={subdomain}
              />
            ))}
          </div>
        )}
        <footer className="mt-12 border-t border-[var(--border)] pt-6 text-center text-sm text-[var(--muted-foreground)]">
          <a href={`/blog/${subdomain}/rss.xml`}>RSS Feed</a>
        </footer>
      </main>
    </div>
  );
}
