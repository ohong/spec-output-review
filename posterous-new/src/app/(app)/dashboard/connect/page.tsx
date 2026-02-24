"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Twitter, Linkedin, Check, Loader2 } from "lucide-react";

export default function ConnectPage() {
  const router = useRouter();
  const [twitterConnected, setTwitterConnected] = useState(false);
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [connecting, setConnecting] = useState<string | null>(null);

  function connectTwitter() {
    setConnecting("twitter");
    // In production, redirect to OAuth flow
    window.location.href = "/api/auth/twitter";
  }

  function connectLinkedin() {
    setConnecting("linkedin");
    // In production, redirect to OAuth flow
    window.location.href = "/api/auth/linkedin";
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <Card className="w-full max-w-md text-center">
        <h1 className="mb-2 text-2xl font-bold">Connect your accounts</h1>
        <p className="mb-8 text-sm text-[var(--muted-foreground)]">
          Connect your social accounts to publish everywhere.
        </p>

        <div className="space-y-4">
          {twitterConnected ? (
            <div className="flex items-center justify-center gap-2 rounded-md border border-green-500 p-3 text-green-600">
              <Check className="h-4 w-4" />
              Twitter connected
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={connectTwitter}
              disabled={connecting === "twitter"}
            >
              {connecting === "twitter" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Twitter className="mr-2 h-4 w-4" />
              )}
              Connect Twitter/X
            </Button>
          )}

          {linkedinConnected ? (
            <div className="flex items-center justify-center gap-2 rounded-md border border-green-500 p-3 text-green-600">
              <Check className="h-4 w-4" />
              LinkedIn connected
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={connectLinkedin}
              disabled={connecting === "linkedin"}
            >
              {connecting === "linkedin" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Linkedin className="mr-2 h-4 w-4" />
              )}
              Connect LinkedIn
            </Button>
          )}
        </div>

        <Button
          variant="ghost"
          className="mt-6"
          onClick={() => router.push("/dashboard")}
        >
          Skip for now
        </Button>
      </Card>
    </div>
  );
}
