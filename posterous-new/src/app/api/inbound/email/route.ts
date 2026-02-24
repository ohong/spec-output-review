import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { profiles, posts, postMedia } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  parseInboundEmail,
  extractEmailUsername,
  extractSenderEmail,
} from "@/lib/email/inbound";
import { formatContent } from "@/lib/ai/formatter";
import { generateSlug, resolveSlugCollision } from "@/lib/slug";
import { uploadToR2 } from "@/lib/storage/r2";
import { sendReviewEmail } from "@/lib/email/outbound";

export async function POST(request: NextRequest) {
  // Verify webhook signature
  const signature = request.headers.get("x-postmark-signature");
  const webhookSecret = process.env.POSTMARK_WEBHOOK_SECRET;

  if (webhookSecret && signature !== webhookSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json();
  const parsed = parseInboundEmail(payload);

  // Extract username from To address
  const username = extractEmailUsername(parsed.to);
  if (!username) {
    return NextResponse.json({ received: true });
  }

  // Find user by inbound email
  const inboundEmail = `${username}@${process.env.POSTMARK_INBOUND_DOMAIN || "post.posterous.app"}`;
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.inboundEmail, inboundEmail))
    .then((rows) => rows[0]);

  if (!profile) {
    // No matching profile, silently discard
    return NextResponse.json({ received: true });
  }

  // Parse title
  let title = parsed.subject || "";

  // Convert to markdown
  let blogContent = parsed.markdownBody;

  // Upload attachments to R2
  const uploadedMedia: { r2Key: string; publicUrl: string; mimeType: string; size: number; name: string }[] = [];

  for (const attachment of parsed.attachments) {
    if (attachment.contentType.startsWith("image/")) {
      try {
        const buffer = Buffer.from(attachment.content, "base64");
        const result = await uploadToR2(
          buffer,
          attachment.contentType,
          profile.userId,
          `attachments/${profile.userId}`
        );
        uploadedMedia.push({
          ...result,
          mimeType: attachment.contentType,
          size: attachment.contentLength,
          name: attachment.name,
        });
      } catch {
        // Skip failed uploads
      }
    }
  }

  // Replace inline images
  for (const inlineImg of parsed.inlineImages) {
    try {
      const buffer = Buffer.from(inlineImg.content, "base64");
      const result = await uploadToR2(
        buffer,
        inlineImg.contentType,
        profile.userId,
        `attachments/${profile.userId}`
      );
      // Replace CID references in content
      blogContent = blogContent.replace(
        new RegExp(`cid:${inlineImg.contentId}`, "g"),
        result.publicUrl
      );
      uploadedMedia.push({
        ...result,
        mimeType: inlineImg.contentType,
        size: inlineImg.contentLength,
        name: inlineImg.name,
      });
    } catch {
      // Skip failed uploads
    }
  }

  // Format with AI
  const formatted = await formatContent(title, blogContent);

  // Use AI-suggested title if blank
  if (!title && formatted.suggestedTitle) {
    title = formatted.suggestedTitle;
  }
  if (!title) {
    title = "Untitled Post";
  }

  // Generate slug
  const baseSlug = generateSlug(title);
  const slug = await resolveSlugCollision(profile.userId, baseSlug);

  // Create post
  const [post] = await db
    .insert(posts)
    .values({
      userId: profile.userId,
      title,
      slug,
      rawContent: parsed.htmlBody || parsed.textBody,
      blogContent,
      twitterContent: JSON.stringify(formatted.twitterThread),
      linkedinContent: formatted.linkedinPost,
      seoDescription: formatted.seoDescription,
      status: "pending_review",
      source: "email",
      publishTwitter: profile.defaultPublishTwitter,
      publishLinkedin: profile.defaultPublishLinkedin,
      publishBlog: profile.defaultPublishBlog,
    })
    .returning();

  // Insert media records
  for (const media of uploadedMedia) {
    await db.insert(postMedia).values({
      postId: post.id,
      userId: profile.userId,
      r2Key: media.r2Key,
      publicUrl: media.publicUrl,
      mimeType: media.mimeType,
      fileSizeBytes: media.size,
      originalFilename: media.name,
    });
  }

  // Send review email
  const previewUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/posts/${post.id}/preview`;
  try {
    await sendReviewEmail(extractSenderEmail(parsed.from), title, previewUrl);
  } catch {
    // Non-critical, don't fail the webhook
  }

  return NextResponse.json({ received: true });
}
