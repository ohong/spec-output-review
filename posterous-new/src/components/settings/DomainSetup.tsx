"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface DomainSetupProps {
  subdomain: string;
  currentDomain: string | null;
  verified: boolean;
}

export function DomainSetup({
  subdomain,
  currentDomain,
  verified,
}: DomainSetupProps) {
  const [domain, setDomain] = useState(currentDomain || "");
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [saved, setSaved] = useState(!!currentDomain);
  const [isVerified, setIsVerified] = useState(verified);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      });
      if (res.ok) {
        setSaved(true);
        setIsVerified(false);
      }
    } catch {
      setError("Failed to save domain");
    } finally {
      setSaving(false);
    }
  }

  async function handleVerify() {
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch("/api/domain/verify", { method: "POST" });
      const data = await res.json();
      if (data.verified) {
        setIsVerified(true);
      } else {
        setError("DNS not yet propagated -- try again in a few minutes");
      }
    } catch {
      setError("Verification failed");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Current subdomain</Label>
        <p className="mt-1 text-sm font-mono">
          {subdomain}.posterous.app
        </p>
      </div>

      <div>
        <Label htmlFor="custom-domain">Custom domain</Label>
        <div className="mt-1 flex gap-2">
          <Input
            id="custom-domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="blog.yourdomain.com"
          />
          <Button onClick={handleSave} disabled={saving || !domain}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
          </Button>
        </div>
      </div>

      {saved && domain && (
        <div className="space-y-3 rounded-md border border-[var(--border)] p-4">
          <p className="text-sm font-medium">CNAME setup</p>
          <p className="font-mono text-sm">
            {domain} → {subdomain}.posterous.app
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Add this CNAME record in your DNS provider, then click Verify.
          </p>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleVerify}
              disabled={verifying}
              variant="outline"
            >
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Verify DNS"
              )}
            </Button>
            {isVerified && <Badge variant="success">Verified</Badge>}
            {!isVerified && saved && (
              <Badge variant="warning">Pending</Badge>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
