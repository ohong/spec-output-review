"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  Eye,
  Twitter,
  Linkedin,
  Globe,
  ExternalLink,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import type { Post, PlatformPost } from "@/types";

const statusVariants: Record<string, "success" | "warning" | "destructive" | "outline"> = {
  published: "success",
  pending_review: "warning",
  draft: "outline",
  failed: "destructive",
};

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [platformPosts, setPlatformPosts] = useState<PlatformPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/posts/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
          setPlatformPosts(data.platformPosts || []);
        } else {
          setPost(null);
        }
      } catch {
        setPost(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this post?")) return;
    const res = await fetch(`/api/posts/${params.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Post deleted", "success");
      router.push("/dashboard/posts");
    } else {
      toast("Failed to delete post", "error");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="py-12 text-center">
        <p className="text-[var(--muted-foreground)]">Post not found</p>
        <Link href="/dashboard/posts">
          <Button variant="ghost" className="mt-4">
            Back to posts
          </Button>
        </Link>
      </div>
    );
  }

  const platformIcons: Record<string, React.ReactNode> = {
    twitter: <Twitter className="h-4 w-4" />,
    linkedin: <Linkedin className="h-4 w-4" />,
    blog: <Globe className="h-4 w-4" />,
  };

  return (
    <div className="space-y-6">
      {/* Post header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{post.title}</h1>
          <div className="mt-2 flex items-center gap-3">
            <Badge variant={statusVariants[post.status]}>
              {post.status.replace("_", " ")}
            </Badge>
            {post.publishedAt && (
              <span className="text-sm text-[var(--muted-foreground)]">
                Published {format(new Date(post.publishedAt), "MMM d, yyyy")}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/posts/${post.id}/preview`}>
            <Button variant="outline" size="sm">
              <Eye className="mr-1 h-4 w-4" />
              Preview
            </Button>
          </Link>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="mr-1 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Platform statuses */}
      <Card>
        <CardContent className="p-4">
          <h3 className="mb-3 font-semibold">Platform status</h3>
          <div className="space-y-2">
            {platformPosts.map((pp) => (
              <div
                key={pp.id}
                className="flex items-center justify-between rounded-md border border-[var(--border)] p-3"
              >
                <div className="flex items-center gap-2">
                  {platformIcons[pp.platform]}
                  <span className="capitalize">{pp.platform}</span>
                  <Badge
                    variant={
                      pp.status === "published"
                        ? "success"
                        : pp.status === "failed"
                          ? "destructive"
                          : "outline"
                    }
                  >
                    {pp.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {pp.externalUrl && (
                    <a
                      href={pp.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="ghost" size="icon">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  {pp.status === "failed" && (
                    <Button variant="outline" size="sm">
                      <RefreshCw className="mr-1 h-4 w-4" />
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {platformPosts.length === 0 && (
              <p className="text-sm text-[var(--muted-foreground)]">
                Not yet published to any platform
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardContent className="p-4">
          <h3 className="mb-3 font-semibold">Stats</h3>
          <div className="flex gap-6">
            <div>
              <p className="text-2xl font-bold">{post.viewCount}</p>
              <p className="text-sm text-[var(--muted-foreground)]">
                Blog views
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
