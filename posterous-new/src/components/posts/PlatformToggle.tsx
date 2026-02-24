"use client";

import { Switch } from "@/components/ui/switch";
import { Twitter, Linkedin, Globe } from "lucide-react";

interface PlatformToggleProps {
  publishTwitter: boolean;
  publishLinkedin: boolean;
  publishBlog: boolean;
  onToggle: (platform: "twitter" | "linkedin" | "blog", value: boolean) => void;
}

export function PlatformToggle({
  publishTwitter,
  publishLinkedin,
  publishBlog,
  onToggle,
}: PlatformToggleProps) {
  return (
    <div className="flex gap-6">
      <label className="flex items-center gap-2 text-sm">
        <Switch
          checked={publishTwitter}
          onCheckedChange={(v) => onToggle("twitter", v)}
        />
        <Twitter className="h-4 w-4" />
        Twitter
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Switch
          checked={publishLinkedin}
          onCheckedChange={(v) => onToggle("linkedin", v)}
        />
        <Linkedin className="h-4 w-4" />
        LinkedIn
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Switch
          checked={publishBlog}
          onCheckedChange={(v) => onToggle("blog", v)}
        />
        <Globe className="h-4 w-4" />
        Blog
      </label>
    </div>
  );
}
