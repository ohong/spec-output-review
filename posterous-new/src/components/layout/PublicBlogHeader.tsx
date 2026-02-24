import Link from "next/link";

interface PublicBlogHeaderProps {
  blogTitle: string;
  subdomain: string;
}

export function PublicBlogHeader({ blogTitle, subdomain }: PublicBlogHeaderProps) {
  return (
    <header className="border-b border-[var(--border)] py-6">
      <div className="mx-auto max-w-2xl px-4">
        <Link href={`/blog/${subdomain}`} className="text-2xl font-bold hover:opacity-80">
          {blogTitle}
        </Link>
      </div>
    </header>
  );
}
