interface ReviewPromptProps {
  postTitle: string;
  previewUrl: string;
}

export function ReviewPrompt({ postTitle, previewUrl }: ReviewPromptProps) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 600, margin: "0 auto" }}>
      <h2>Your post is ready for review</h2>
      <p>Your post &quot;<strong>{postTitle}</strong>&quot; has been processed and is ready for publishing.</p>
      <a
        href={previewUrl}
        style={{
          display: "inline-block",
          padding: "12px 24px",
          background: "#000",
          color: "#fff",
          textDecoration: "none",
          borderRadius: "6px",
        }}
      >
        Review &amp; Publish
      </a>
    </div>
  );
}
