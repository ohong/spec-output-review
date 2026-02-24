"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PreviewPanel } from "@/components/posts/PreviewPanel";
import { PlatformToggle } from "@/components/posts/PlatformToggle";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import type { Post } from "@/types";

export default function PreviewPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishTwitter, setPublishTwitter] = useState(true);
  const [publishLinkedin, setPublishLinkedin] = useState(true);
  const [publishBlog, setPublishBlog] = useState(true);
  const [partialFailure, setPartialFailure] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/posts/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
          setPublishTwitter(data.publishTwitter);
          setPublishLinkedin(data.publishLinkedin);
          setPublishBlog(data.publishBlog);
        }
      } catch {
        toast("Failed to load post", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id, toast]);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const res = await fetch(`/api/posts/${params.id}/preview`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setPost((prev) =>
          prev
            ? {
                ...prev,
                twitterContent: JSON.stringify(data.twitterContent),
                linkedinContent: data.linkedinContent,
                seoDescription: data.seoDescription,
              }
            : null
        );
        toast("Previews regenerated", "success");
      }
    } catch {
      toast("Failed to regenerate", "error");
    } finally {
      setRegenerating(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setPartialFailure(null);
    try {
      const res = await fetch(`/api/posts/${params.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publishTwitter, publishLinkedin, publishBlog }),
      });

      if (res.ok) {
        const data = await res.json();
        const failed = data.platformPosts?.filter(
          (pp: { status: string }) => pp.status === "failed"
        );

        if (failed?.length > 0) {
          const platforms = failed.map(
            (pp: { platform: string }) => pp.platform
          );
          setPartialFailure(
            `${platforms.join(", ")} failed. Other platforms published successfully.`
          );
        } else {
          toast("Published successfully!", "success");
          router.push(`/dashboard/posts/${params.id}`);
        }
      } else {
        toast("Publishing failed", "error");
      }
    } catch {
      toast("Publishing failed", "error");
    } finally {
      setPublishing(false);
    }
  }

  async function handleSaveDraft() {
    await fetch(`/api/posts/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "draft" }),
    });
    toast("Saved as draft", "success");
    router.push("/dashboard/posts");
  }

  function handlePlatformToggle(
    platform: "twitter" | "linkedin" | "blog",
    value: boolean
  ) {
    if (platform === "twitter") setPublishTwitter(value);
    if (platform === "linkedin") setPublishLinkedin(value);
    if (platform === "blog") setPublishBlog(value);
  }

  const twitterContent = post?.twitterContent
    ? JSON.parse(post.twitterContent)
    : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Preview & Publish</h1>

      {partialFailure && (
        <div className="flex items-center gap-2 rounded-md border border-yellow-500 bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-100">
          <AlertTriangle className="h-4 w-4" />
          {partialFailure}
        </div>
      )}

      <PreviewPanel
        blogContent={post?.blogContent || ""}
        twitterContent={twitterContent}
        linkedinContent={post?.linkedinContent || null}
        title={post?.title || ""}
        loading={loading || regenerating}
      />

      <div className="flex items-center justify-between">
        <PlatformToggle
          publishTwitter={publishTwitter}
          publishLinkedin={publishLinkedin}
          publishBlog={publishBlog}
          onToggle={handlePlatformToggle}
        />

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleRegenerate}
            disabled={regenerating}
          >
            <RefreshCw className={`mr-1 h-4 w-4 ${regenerating ? "animate-spin" : ""}`} />
            Regenerate
          </Button>
          <Button variant="outline" onClick={handleSaveDraft}>
            Save as Draft
          </Button>
          <Button onClick={handlePublish} disabled={publishing}>
            {publishing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish Now"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
