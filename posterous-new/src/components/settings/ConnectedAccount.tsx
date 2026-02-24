"use client";

import { Button } from "@/components/ui/button";
import { Twitter, Linkedin, Loader2 } from "lucide-react";
import { useState } from "react";

interface ConnectedAccountProps {
  platform: "twitter" | "linkedin";
  username: string;
  avatarUrl?: string | null;
  onDisconnect: () => Promise<void>;
}

const platformIcons = {
  twitter: Twitter,
  linkedin: Linkedin,
};

export function ConnectedAccount({
  platform,
  username,
  avatarUrl,
  onDisconnect,
}: ConnectedAccountProps) {
  const [disconnecting, setDisconnecting] = useState(false);
  const Icon = platformIcons[platform];

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      await onDisconnect();
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <div className="flex items-center justify-between rounded-md border border-[var(--border)] p-4">
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5" />
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={username}
            className="h-8 w-8 rounded-full"
          />
        )}
        <div>
          <p className="font-medium capitalize">{platform}</p>
          <p className="text-sm text-[var(--muted-foreground)]">@{username}</p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDisconnect}
        disabled={disconnecting}
      >
        {disconnecting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          "Disconnect"
        )}
      </Button>
    </div>
  );
}
