import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { createGzip } from "zlib";
import { Readable } from "stream";

async function getUserId(request: NextRequest): Promise<string | null> {
  return "user-placeholder";
}

export async function GET(request: NextRequest) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allPosts = await db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt));

  // Build a simple text-based export (ZIP would require archiver lib)
  // For simplicity, export as a concatenated markdown file
  let exportContent = `# Posterous Export\n\nExported: ${new Date().toISOString()}\n\nTotal posts: ${allPosts.length}\n\n---\n\n`;

  for (const post of allPosts) {
    exportContent += `---\ntitle: "${post.title}"\nslug: ${post.slug}\nstatus: ${post.status}\nsource: ${post.source}\ncreated: ${post.createdAt.toISOString()}\n${post.publishedAt ? `published: ${post.publishedAt.toISOString()}` : ""}\n---\n\n${post.blogContent}\n\n---\n\n`;
  }

  return new NextResponse(exportContent, {
    headers: {
      "Content-Type": "text/markdown",
      "Content-Disposition": `attachment; filename="posterous-export.md"`,
    },
  });
}
