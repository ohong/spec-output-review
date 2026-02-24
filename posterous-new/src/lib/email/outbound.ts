interface SendEmailOptions {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<void> {
  const token = process.env.POSTMARK_SERVER_TOKEN;
  if (!token) {
    console.warn("POSTMARK_SERVER_TOKEN not set, skipping email send");
    return;
  }

  const response = await fetch("https://api.postmarkapp.com/email", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Postmark-Server-Token": token,
    },
    body: JSON.stringify({
      From: process.env.POSTMARK_FROM_EMAIL || "hello@posterous.app",
      To: options.to,
      Subject: options.subject,
      HtmlBody: options.htmlBody,
      TextBody: options.textBody || "",
      MessageStream: "outbound",
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Postmark email failed: ${response.status} ${text}`);
  }
}

export async function sendReviewEmail(
  to: string,
  postTitle: string,
  previewUrl: string
): Promise<void> {
  await sendEmail({
    to,
    subject: `Your post is ready — review and publish: ${postTitle}`,
    htmlBody: `
      <h2>Your post is ready for review</h2>
      <p>Your post "<strong>${postTitle}</strong>" has been processed and is ready for publishing.</p>
      <p><a href="${previewUrl}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">Review &amp; Publish</a></p>
    `,
  });
}

export async function sendPublishConfirmation(
  to: string,
  postTitle: string,
  blogUrl: string
): Promise<void> {
  await sendEmail({
    to,
    subject: `Published! ${postTitle}`,
    htmlBody: `
      <h2>Your post has been published</h2>
      <p>"<strong>${postTitle}</strong>" is now live.</p>
      <p><a href="${blogUrl}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">View Post</a></p>
    `,
  });
}

export async function sendFailureNotice(
  to: string,
  postTitle: string,
  platforms: string[]
): Promise<void> {
  await sendEmail({
    to,
    subject: `Publishing failed: ${postTitle}`,
    htmlBody: `
      <h2>Publishing failed</h2>
      <p>Your post "<strong>${postTitle}</strong>" failed to publish to: ${platforms.join(", ")}.</p>
      <p>Please retry from your dashboard.</p>
    `,
  });
}
