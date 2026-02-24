import Link from "next/link";
import { format } from "date-fns";

interface PostCardProps {
  title: string;
  excerpt: string;
  publishedAt: Date;
  slug: string;
  subdomain: string;
}

export function PostCard({
  title,
  excerpt,
  publishedAt,
  slug,
  subdomain,
}: PostCardProps) {
  return (
    <article className="border-b border-[var(--border)] py-6">
      <Link href={`/blog/${subdomain}/${slug}`}>
        <h2 className="text-xl font-bold hover:underline">{title}</h2>
      </Link>
      <p className="mt-2 text-[var(--muted-foreground)]">{excerpt}</p>
      <time className="mt-2 block text-sm text-[var(--muted-foreground)]">
        {format(new Date(publishedAt), "MMMM d, yyyy")}
      </time>
    </article>
  );
}
