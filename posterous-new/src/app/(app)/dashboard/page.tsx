"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnalyticsSummaryCards } from "@/components/analytics/AnalyticsSummary";
import { PostsTable } from "@/components/posts/PostsTable";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type { AnalyticsSummary, Post } from "@/types";

export default function DashboardPage() {
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  const inboundEmail = "you@post.posterous.app"; // Placeholder

  useEffect(() => {
    async function load() {
      try {
        const [analyticsRes, postsRes] = await Promise.all([
          fetch("/api/analytics"),
          fetch("/api/posts?limit=5"),
        ]);
        if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
        if (postsRes.ok) {
          const data = await postsRes.json();
          setPosts(data.posts || []);
        }
      } catch {
        setError(true);
        toast("Failed to load dashboard", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [toast]);

  function copyEmail() {
    navigator.clipboard.writeText(inboundEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-[var(--muted-foreground)]">Failed to load dashboard</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Quick publish banner */}
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm text-[var(--muted-foreground)]">
              Your email address
            </p>
            <p className="font-mono text-sm">{inboundEmail}</p>
          </div>
          <Button variant="outline" size="sm" onClick={copyEmail}>
            {copied ? (
              <Check className="mr-1 h-4 w-4" />
            ) : (
              <Copy className="mr-1 h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        </CardContent>
      </Card>

      {/* Analytics */}
      <AnalyticsSummaryCards data={analytics} loading={loading} />

      {/* Recent posts */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent posts</h2>
          <Link href="/dashboard/posts">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </div>
        <PostsTable posts={posts} loading={loading} />
      </div>

      {!loading && posts.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-lg text-[var(--muted-foreground)]">
            Send your first email to {inboundEmail}
          </p>
        </div>
      )}
    </div>
  );
}
