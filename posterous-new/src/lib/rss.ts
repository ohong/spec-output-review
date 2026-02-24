import { Feed } from "feed";

interface RSSPost {
  title: string;
  slug: string;
  blogContent: string;
  seoDescription: string | null;
  publishedAt: Date;
}

export function buildRSSFeed(
  subdomain: string,
  blogTitle: string,
  blogDescription: string | null,
  posts: RSSPost[]
): string {
  const siteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/blog/${subdomain}`;

  const feed = new Feed({
    title: blogTitle,
    description: blogDescription || `${blogTitle} - powered by Posterous`,
    id: siteUrl,
    link: siteUrl,
    language: "en",
    copyright: `All rights reserved ${new Date().getFullYear()}`,
    updated: posts.length > 0 ? posts[0].publishedAt : new Date(),
    feedLinks: {
      rss2: `${siteUrl}/rss.xml`,
    },
  });

  for (const post of posts) {
    feed.addItem({
      title: post.title,
      id: `${siteUrl}/${post.slug}`,
      link: `${siteUrl}/${post.slug}`,
      description: post.seoDescription || post.blogContent.slice(0, 160),
      content: post.blogContent,
      date: post.publishedAt,
    });
  }

  return feed.rss2();
}
