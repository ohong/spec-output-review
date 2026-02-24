"use client";

import { useEffect, useState } from "react";
import { ConnectedAccount } from "@/components/settings/ConnectedAccount";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { Twitter, Linkedin } from "lucide-react";
import type { ConnectedAccount as ConnectedAccountType } from "@/types";

export default function AccountsPage() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<ConnectedAccountType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // In production: fetch connected accounts
        // Placeholder empty
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleDisconnect(platform: string) {
    try {
      // In production: DELETE /api/accounts/:platform
      setAccounts(accounts.filter((a) => a.platform !== platform));
      toast("Account disconnected", "success");
    } catch {
      toast("Failed to disconnect", "error");
    }
  }

  const twitterAccount = accounts.find((a) => a.platform === "twitter");
  const linkedinAccount = accounts.find((a) => a.platform === "linkedin");

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Connected accounts</h1>

      <div className="space-y-4">
        {twitterAccount ? (
          <ConnectedAccount
            platform="twitter"
            username={twitterAccount.platformUsername}
            avatarUrl={twitterAccount.platformAvatarUrl}
            onDisconnect={() => handleDisconnect("twitter")}
          />
        ) : (
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => (window.location.href = "/api/auth/twitter")}
          >
            <Twitter className="mr-2 h-4 w-4" />
            Connect Twitter/X
          </Button>
        )}

        {linkedinAccount ? (
          <ConnectedAccount
            platform="linkedin"
            username={linkedinAccount.platformUsername}
            avatarUrl={linkedinAccount.platformAvatarUrl}
            onDisconnect={() => handleDisconnect("linkedin")}
          />
        ) : (
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => (window.location.href = "/api/auth/linkedin")}
          >
            <Linkedin className="mr-2 h-4 w-4" />
            Connect LinkedIn
          </Button>
        )}
      </div>
    </div>
  );
}
