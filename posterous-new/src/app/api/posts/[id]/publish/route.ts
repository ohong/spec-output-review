import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, platformPosts, profiles, connectedAccounts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { publishToBlog } from "@/lib/publishing/blog";
import { publishToTwitter } from "@/lib/publishing/twitter";
import { publishToLinkedIn } from "@/lib/publishing/linkedin";
import {
  sendPublishConfirmation,
  sendFailureNotice,
} from "@/lib/email/outbound";
import { z } from "zod";

async function getUserId(request: NextRequest): Promise<string | null> {
  return "user-placeholder";
}

const publishSchema = z.object({
  publishTwitter: z.boolean(),
  publishLinkedin: z.boolean(),
  publishBlog: z.boolean(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = publishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { publishTwitter, publishLinkedin, publishBlog } = parsed.data;

  // Get post
  const post = await db
    .select()
    .from(posts)
    .where(and(eq(posts.id, id), eq(posts.userId, userId)))
    .then((rows) => rows[0]);

  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Update platform toggles
  await db
    .update(posts)
    .set({ publishTwitter, publishLinkedin, publishBlog, updatedAt: new Date() })
    .where(eq(posts.id, id));

  // Get profile for subdomain
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .then((rows) => rows[0]);

  // Get connected accounts
  const accounts = await db
    .select()
    .from(connectedAccounts)
    .where(eq(connectedAccounts.userId, userId));

  const results: Array<{
    platform: string;
    status: string;
    externalPostId?: string;
    externalUrl?: string;
    errorMessage?: string;
  }> = [];

  // Publish to each platform in parallel
  const publishPromises: Promise<void>[] = [];

  if (publishBlog && profile) {
    publishPromises.push(
      publishToBlog(id, userId, profile.subdomain, post.slug)
        .then((result) => {
          results.push({
            platform: "blog",
            status: "published",
            externalPostId: result.externalPostId,
            externalUrl: result.externalUrl,
          });
        })
        .catch((err) => {
          results.push({
            platform: "blog",
            status: "failed",
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          });
        })
    );
  }

  if (publishTwitter && post.twitterContent) {
    const twitterAccount = accounts.find((a) => a.platform === "twitter");
    if (twitterAccount) {
      const tweets = JSON.parse(post.twitterContent) as string[];
      publishPromises.push(
        publishToTwitter(twitterAccount.accessTokenEncrypted, tweets)
          .then((result) => {
            results.push({
              platform: "twitter",
              status: "published",
              externalPostId: result.externalPostId,
              externalUrl: result.externalUrl,
            });
          })
          .catch((err) => {
            results.push({
              platform: "twitter",
              status: "failed",
              errorMessage:
                err instanceof Error ? err.message : "Unknown error",
            });
          })
      );
    }
  }

  if (publishLinkedin && post.linkedinContent) {
    const linkedinAccount = accounts.find((a) => a.platform === "linkedin");
    if (linkedinAccount) {
      publishPromises.push(
        publishToLinkedIn(
          linkedinAccount.accessTokenEncrypted,
          linkedinAccount.platformUserId,
          post.linkedinContent
        )
          .then((result) => {
            results.push({
              platform: "linkedin",
              status: "published",
              externalPostId: result.externalPostId,
              externalUrl: result.externalUrl,
            });
          })
          .catch((err) => {
            results.push({
              platform: "linkedin",
              status: "failed",
              errorMessage:
                err instanceof Error ? err.message : "Unknown error",
            });
          })
      );
    }
  }

  await Promise.allSettled(publishPromises);

  // Insert platform_posts records
  for (const result of results) {
    await db.insert(platformPosts).values({
      postId: id,
      userId,
      platform: result.platform,
      externalPostId: result.externalPostId || null,
      externalUrl: result.externalUrl || null,
      status: result.status,
      errorMessage: result.errorMessage || null,
      publishedAt: result.status === "published" ? new Date() : null,
    });
  }

  // Update overall post status
  const blogPublished = results.some(
    (r) => r.platform === "blog" && r.status === "published"
  );
  const anyFailed = results.some((r) => r.status === "failed");

  await db
    .update(posts)
    .set({
      status: blogPublished ? "published" : anyFailed ? "failed" : "published",
      publishedAt: blogPublished ? new Date() : undefined,
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));

  // Send notification emails
  if (profile) {
    const failedPlatforms = results
      .filter((r) => r.status === "failed")
      .map((r) => r.platform);

    if (failedPlatforms.length > 0 && profile.notifyOnFailure) {
      try {
        // Would need user email from auth - placeholder
      } catch {
        // Non-critical
      }
    } else if (profile.notifyOnPublish) {
      try {
        // Would need user email from auth - placeholder
      } catch {
        // Non-critical
      }
    }
  }

  return NextResponse.json({ platformPosts: results });
}
