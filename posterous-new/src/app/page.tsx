import Link from "next/link";
import { Mail, Sparkles, Share2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4">
        <span className="text-xl font-bold">Posterous</span>
        <div className="flex gap-2">
          <Link href="/login">
            <Button variant="ghost">Sign in</Button>
          </Link>
          <Link href="/signup">
            <Button>Get started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          Email once. Publish everywhere.
        </h1>
        <p className="mt-6 text-xl text-[var(--muted-foreground)]">
          Send an email. AI formats it for Twitter, LinkedIn, and your blog.
          Published simultaneously, zero effort.
        </p>
        <div className="mt-10">
          <Link href="/signup">
            <Button size="lg">Start publishing free</Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold">How it works</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="font-semibold">1. Send an email</h3>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Write your content in your favorite email client and send it to
              your personal Posterous address.
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-semibold">2. AI formats it</h3>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Claude AI reformats your content for each platform — threads for
              Twitter, professional posts for LinkedIn, SEO-ready blog posts.
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)]">
              <Share2 className="h-6 w-6" />
            </div>
            <h3 className="font-semibold">3. Published everywhere</h3>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Review and publish to all your connected platforms with one click.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              icon: Mail,
              title: "Email-first",
              description: "Write in your email client. No dashboards required.",
            },
            {
              icon: Sparkles,
              title: "AI formatting",
              description: "Content optimized for each platform automatically.",
            },
            {
              icon: Share2,
              title: "Cross-posting",
              description: "Twitter, LinkedIn, and your blog in one go.",
            },
            {
              icon: Globe,
              title: "Hosted blog",
              description: "Your own blog at username.posterous.app with custom domain support.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg border border-[var(--border)] p-6"
            >
              <feature.icon className="mb-3 h-6 w-6" />
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center">
        <h2 className="text-3xl font-bold">Start publishing free</h2>
        <p className="mt-4 text-[var(--muted-foreground)]">
          No credit card required. Set up in under 2 minutes.
        </p>
        <div className="mt-8">
          <Link href="/signup">
            <Button size="lg">Create your account</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] px-6 py-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <span className="text-sm text-[var(--muted-foreground)]">
            Posterous
          </span>
          <div className="flex gap-4 text-sm text-[var(--muted-foreground)]">
            <a href="#" className="hover:underline">
              Privacy
            </a>
            <a href="#" className="hover:underline">
              Terms
            </a>
            <a href="#" className="hover:underline">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
