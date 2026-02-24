"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PostsTable } from "@/components/posts/PostsTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { Post, PostStatus } from "@/types";

const statusFilters: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Pending Review", value: "pending_review" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
  { label: "Failed", value: "failed" },
];

export default function PostsPage() {
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        if (statusFilter) params.set("status", statusFilter);

        const res = await fetch(`/api/posts?${params}`);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.posts || []);
          setTotal(data.total || 0);
        }
      } catch {
        toast("Failed to load posts", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, statusFilter, toast]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts(posts.filter((p) => p.id !== id));
      toast("Post deleted", "success");
    } else {
      toast("Failed to delete post", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Link href="/dashboard/posts/new">
          <Button>New Post</Button>
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-[var(--border)]">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => {
              setStatusFilter(f.value);
              setPage(1);
            }}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === f.value
                ? "border-b-2 border-[var(--primary)] text-[var(--foreground)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <PostsTable posts={posts} loading={loading} onDelete={handleDelete} />

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <span className="flex items-center text-sm text-[var(--muted-foreground)]">
            Page {page} of {Math.ceil(total / limit)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= Math.ceil(total / limit)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
