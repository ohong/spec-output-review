import { parse } from "node-html-parser";
import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export interface ParsedEmail {
  from: string;
  to: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  markdownBody: string;
  attachments: EmailAttachment[];
  inlineImages: InlineImage[];
}

export interface EmailAttachment {
  name: string;
  contentType: string;
  content: string; // base64
  contentLength: number;
}

export interface InlineImage {
  contentId: string;
  name: string;
  contentType: string;
  content: string; // base64
  contentLength: number;
}

export function parseInboundEmail(payload: Record<string, unknown>): ParsedEmail {
  const from = (payload.From as string) || (payload.FromFull as { Email: string })?.Email || "";
  const to = (payload.To as string) || (payload.ToFull as { Email: string }[])?.map(t => t.Email).join(", ") || "";
  const subject = (payload.Subject as string) || "";
  const htmlBody = (payload.HtmlBody as string) || "";
  const textBody = (payload.TextBody as string) || "";

  // Convert HTML to markdown
  let markdownBody = textBody;
  if (htmlBody) {
    const root = parse(htmlBody);
    // Remove script/style tags
    root.querySelectorAll("script, style").forEach((el) => el.remove());
    markdownBody = turndown.turndown(root.toString());
  }

  // Parse attachments
  const rawAttachments = (payload.Attachments as Array<Record<string, unknown>>) || [];
  const attachments: EmailAttachment[] = rawAttachments.map((a) => ({
    name: a.Name as string,
    contentType: a.ContentType as string,
    content: a.Content as string,
    contentLength: a.ContentLength as number,
  }));

  // Parse inline images (Content-ID references)
  const inlineImages: InlineImage[] = rawAttachments
    .filter((a) => a.ContentID)
    .map((a) => ({
      contentId: (a.ContentID as string).replace(/[<>]/g, ""),
      name: a.Name as string,
      contentType: a.ContentType as string,
      content: a.Content as string,
      contentLength: a.ContentLength as number,
    }));

  return {
    from,
    to,
    subject,
    htmlBody,
    textBody,
    markdownBody,
    attachments: attachments.filter((a) => !rawAttachments.find(
      (r) => r.Name === a.name && r.ContentID
    )),
    inlineImages,
  };
}

export function extractEmailUsername(toAddress: string): string | null {
  const match = toAddress.match(/^([^@]+)@/);
  return match ? match[1].toLowerCase() : null;
}

export function extractSenderEmail(from: string): string {
  const match = from.match(/<([^>]+)>/);
  return match ? match[1].toLowerCase() : from.toLowerCase().trim();
}
