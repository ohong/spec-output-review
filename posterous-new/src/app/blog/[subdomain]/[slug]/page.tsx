import { db } from "@/lib/db";
import { profiles, posts } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { PublicBlogHeader } from "@/components/layout/PublicBlogHeader";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import type { Metadata } from "next";

interface PostPageProps {
  params: Promise<{ subdomain: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { subdomain, slug } = await params;

  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.subdomain, subdomain))
    .then((rows) => rows[0]);

  if (!profile) return { title: "Post not found" };

  const post = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.userId, profile.userId),
        eq(posts.slug, slug),
        eq(posts.status, "published")
      )
    )
    .then((rows) => rows[0]);

  if (!post) return { title: "Post not found" };

  return {
    title: `${post.title} | ${profile.blogTitle}`,
    description: post.seoDescription || post.blogContent.slice(0, 160),
    openGraph: {
      title: post.title,
      description: post.seoDescription || post.blogContent.slice(0, 160),
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.seoDescription || post.blogContent.slice(0, 160),
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { subdomain, slug } = await params;

  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.subdomain, subdomain))
    .then((rows) => rows[0]);

  if (!profile) {
    notFound();
  }

  const post = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.userId, profile.userId),
        eq(posts.slug, slug),
        eq(posts.status, "published")
      )
    )
    .then((rows) => rows[0]);

  if (!post) {
    notFound();
  }

  // Increment view count (fire-and-forget)
  db.update(posts)
    .set({ viewCount: sql`${posts.viewCount} + 1` })
    .where(eq(posts.id, post.id))
    .catch(() => {});

  return (
    <div className="min-h-screen">
      <PublicBlogHeader blogTitle={profile.blogTitle} subdomain={subdomain} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <article>
          <header className="mb-8">
            <h1 className="text-3xl font-bold">{post.title}</h1>
            {post.publishedAt && (
              <time className="mt-2 block text-sm text-[var(--muted-foreground)]">
                {format(new Date(post.publishedAt), "MMMM d, yyyy")}
              </time>
            )}
          </header>
          <div
            className="prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: post.blogContent }}
          />
        </article>
        <footer className="mt-12 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted-foreground)]">
          <a href={`/blog/${subdomain}`} className="hover:underline">
            {profile.blogTitle}
          </a>
          {" | "}
          <a href={`/blog/${subdomain}/rss.xml`} className="hover:underline">
            RSS
          </a>
        </footer>
      </main>
    </div>
  );
}
