"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, CheckCircle, Eye, TrendingUp } from "lucide-react";
import type { AnalyticsSummary } from "@/types";

interface AnalyticsSummaryProps {
  data: AnalyticsSummary | null;
  loading?: boolean;
}

export function AnalyticsSummaryCards({ data, loading }: AnalyticsSummaryProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    { label: "Total Posts", value: data.totalPosts, icon: FileText },
    { label: "Published", value: data.publishedPosts, icon: CheckCircle },
    { label: "Total Views", value: data.totalViews, icon: Eye },
    { label: "This Week", value: data.postsThisWeek, icon: TrendingUp },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="flex items-center gap-4 p-4">
            <stat.icon className="h-8 w-8 text-[var(--muted-foreground)]" />
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-[var(--muted-foreground)]">
                {stat.label}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
