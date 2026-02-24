import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Posterous - Email once. Publish everywhere.",
  description:
    "Email-first, AI-enhanced cross-platform publishing for independent creators.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 9999, background: "#2563eb", color: "white", textAlign: "center", padding: "6px 0", fontSize: "13px", fontWeight: 700, letterSpacing: "0.05em" }}>
          NEW SPEC BUILD — port 3001
        </div>
        <div style={{ height: "32px" }} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
