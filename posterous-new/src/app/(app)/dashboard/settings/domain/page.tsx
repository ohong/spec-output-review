"use client";

import { useEffect, useState } from "react";
import { DomainSetup } from "@/components/settings/DomainSetup";
import { Skeleton } from "@/components/ui/skeleton";

export default function DomainPage() {
  const [loading, setLoading] = useState(true);
  const [subdomain, setSubdomain] = useState("");
  const [customDomain, setCustomDomain] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        // In production: fetch profile data
        setSubdomain("yourname");
        setCustomDomain(null);
        setVerified(false);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Custom domain</h1>
      <DomainSetup
        subdomain={subdomain}
        currentDomain={customDomain}
        verified={verified}
      />
    </div>
  );
}
