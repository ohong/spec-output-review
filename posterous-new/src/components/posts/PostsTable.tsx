"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Pencil, Trash2, Twitter, Linkedin, Globe } from "lucide-react";
import { format } from "date-fns";
import type { Post } from "@/types";

const statusVariants: Record<string, "success" | "warning" | "destructive" | "outline"> = {
  published: "success",
  pending_review: "warning",
  draft: "outline",
  failed: "destructive",
};

interface PostsTableProps {
  posts: Post[];
  loading?: boolean;
  onDelete?: (id: string) => void;
}

export function PostsTable({ posts, loading, onDelete }: PostsTableProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="py-12 text-center text-[var(--muted-foreground)]">
        No posts yet — send an email to publish your first post
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="pb-3 text-left font-medium">Title</th>
            <th className="pb-3 text-left font-medium">Status</th>
            <th className="pb-3 text-left font-medium">Source</th>
            <th className="pb-3 text-left font-medium">Platforms</th>
            <th className="pb-3 text-left font-medium">Created</th>
            <th className="pb-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id} className="border-b border-[var(--border)]">
              <td className="py-3 font-medium">
                <Link
                  href={`/dashboard/posts/${post.id}`}
                  className="hover:underline"
                >
                  {post.title}
                </Link>
              </td>
              <td className="py-3">
                <Badge variant={statusVariants[post.status]}>
                  {post.status.replace("_", " ")}
                </Badge>
              </td>
              <td className="py-3 capitalize">{post.source}</td>
              <td className="py-3">
                <div className="flex gap-1">
                  {post.publishTwitter && <Twitter className="h-4 w-4" />}
                  {post.publishLinkedin && <Linkedin className="h-4 w-4" />}
                  {post.publishBlog && <Globe className="h-4 w-4" />}
                </div>
              </td>
              <td className="py-3 text-[var(--muted-foreground)]">
                {format(new Date(post.createdAt), "MMM d, yyyy")}
              </td>
              <td className="py-3">
                <div className="flex justify-end gap-1">
                  <Link href={`/dashboard/posts/${post.id}/preview`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/dashboard/posts/${post.id}`}>
                    <Button variant="ghost" size="icon">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(post.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
