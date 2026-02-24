"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Check, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [subdomainStatus, setSubdomainStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle");
  const [submitting, setSubmitting] = useState(false);

  const checkSubdomain = useCallback(async (slug: string) => {
    if (!slug || slug.length < 2) {
      setSubdomainStatus("idle");
      return;
    }
    setSubdomainStatus("checking");
    try {
      const res = await fetch(
        `/api/subdomains/check?slug=${encodeURIComponent(slug)}`
      );
      const data = await res.json();
      setSubdomainStatus(data.available ? "available" : "taken");
    } catch {
      setSubdomainStatus("idle");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      checkSubdomain(subdomain);
    }, 400);
    return () => clearTimeout(timer);
  }, [subdomain, checkSubdomain]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, subdomain }),
      });
      if (res.ok) {
        router.push("/verify-email");
      } else {
        toast("Something went wrong, try again", "error");
      }
    } catch {
      toast("Something went wrong, try again", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-[480px]">
        <h1 className="mb-6 text-2xl font-bold">Create your account</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div>
            <Label htmlFor="subdomain">Subdomain</Label>
            <div className="relative">
              <Input
                id="subdomain"
                value={subdomain}
                onChange={(e) =>
                  setSubdomain(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                  )
                }
                required
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {subdomainStatus === "checking" && (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--muted-foreground)]" />
                )}
                {subdomainStatus === "available" && (
                  <Check className="h-4 w-4 text-green-600" />
                )}
                {subdomainStatus === "taken" && (
                  <X className="h-4 w-4 text-red-600" />
                )}
              </div>
            </div>
            {subdomain && (
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                {subdomain}.posterous.app
              </p>
            )}
            {subdomainStatus === "taken" && (
              <p className="mt-1 text-xs text-red-600">Already taken</p>
            )}
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={
              submitting ||
              subdomainStatus === "taken" ||
              subdomainStatus === "checking"
            }
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Create account"
            )}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-[var(--muted-foreground)]">
          Already have an account?{" "}
          <Link href="/login" className="underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
