"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Twitter, Linkedin, Globe } from "lucide-react";

interface PreviewPanelProps {
  blogContent: string;
  twitterContent: string[] | null;
  linkedinContent: string | null;
  title: string;
  loading?: boolean;
}

export function PreviewPanel({
  blogContent,
  twitterContent,
  linkedinContent,
  title,
  loading,
}: PreviewPanelProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Blog Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Blog
          </CardTitle>
        </CardHeader>
        <CardContent>
          <h3 className="mb-2 text-lg font-bold">{title}</h3>
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: blogContent }}
          />
        </CardContent>
      </Card>

      {/* Twitter Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Twitter className="h-4 w-4" />
            Twitter Thread
          </CardTitle>
        </CardHeader>
        <CardContent>
          {twitterContent ? (
            <div className="space-y-3">
              {twitterContent.map((tweet, i) => (
                <div
                  key={i}
                  className="rounded-md border border-[var(--border)] p-3"
                >
                  <p className="text-sm">{tweet}</p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {tweet.length}/280 chars
                    {twitterContent.length > 1 &&
                      ` - ${i + 1}/${twitterContent.length}`}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              No Twitter content generated
            </p>
          )}
        </CardContent>
      </Card>

      {/* LinkedIn Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Linkedin className="h-4 w-4" />
            LinkedIn
          </CardTitle>
        </CardHeader>
        <CardContent>
          {linkedinContent ? (
            <div>
              <p className="whitespace-pre-wrap text-sm">{linkedinContent}</p>
              <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                {linkedinContent.length}/1300 chars
              </p>
            </div>
          ) : (
            <p className="text-sm text-[var(--muted-foreground)]">
              No LinkedIn content generated
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
