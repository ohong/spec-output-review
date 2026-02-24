"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(
        () => setResendCountdown(resendCountdown - 1),
        1000
      );
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);

    // Auto-advance
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all filled
    if (next.every((d) => d !== "")) {
      verifyOtp(next.join(""));
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  async function verifyOtp(code: string) {
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: code }),
      });
      if (res.ok) {
        router.push("/dashboard/connect");
      } else {
        const data = await res.json();
        setError(data.error || "Incorrect code, try again");
      }
    } catch {
      setError("Incorrect code, try again");
    }
  }

  async function handleResend() {
    setResendCountdown(60);
    await fetch("/api/auth/resend-otp", { method: "POST" });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-[400px] text-center">
        <h1 className="mb-2 text-2xl font-bold">Verify your email</h1>
        <p className="mb-6 text-sm text-[var(--muted-foreground)]">
          Enter the 6-digit code sent to your email.
        </p>
        <div className="flex justify-center gap-2">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={`h-12 w-12 rounded-md border text-center text-lg font-semibold ${
                error ? "border-red-500" : "border-[var(--border)]"
              } bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--ring)]`}
            />
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-6">
          {resendCountdown > 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              Resend code in {resendCountdown}s
            </p>
          ) : (
            <Button variant="ghost" size="sm" onClick={handleResend}>
              Resend code
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
