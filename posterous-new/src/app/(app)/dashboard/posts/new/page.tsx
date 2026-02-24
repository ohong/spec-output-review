"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PostEditor } from "@/components/posts/PostEditor";
import { PlatformToggle } from "@/components/posts/PlatformToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export default function NewPostPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [publishTwitter, setPublishTwitter] = useState(true);
  const [publishLinkedin, setPublishLinkedin] = useState(true);
  const [publishBlog, setPublishBlog] = useState(true);
  const [generating, setGenerating] = useState(false);

  async function handleGenerate() {
    if (!title.trim() || !content.trim()) {
      toast("Title and content are required", "error");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          rawContent: content,
          publishTwitter,
          publishLinkedin,
          publishBlog,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/dashboard/posts/${data.id}/preview`);
      } else {
        toast("Failed to generate previews", "error");
      }
    } catch {
      toast("Failed to generate previews", "error");
    } finally {
      setGenerating(false);
    }
  }

  function handlePlatformToggle(
    platform: "twitter" | "linkedin" | "blog",
    value: boolean
  ) {
    if (platform === "twitter") setPublishTwitter(value);
    if (platform === "linkedin") setPublishLinkedin(value);
    if (platform === "blog") setPublishBlog(value);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New Post</h1>

      <Input
        placeholder="Post title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="text-lg font-semibold"
      />

      <PostEditor content={content} onChange={setContent} />

      <div className="flex items-center justify-between">
        <PlatformToggle
          publishTwitter={publishTwitter}
          publishLinkedin={publishLinkedin}
          publishBlog={publishBlog}
          onToggle={handlePlatformToggle}
        />

        <Button onClick={handleGenerate} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              AI is formatting your post...
            </>
          ) : (
            "Generate Previews"
          )}
        </Button>
      </div>
    </div>
  );
}
