interface PublishConfirmationProps {
  postTitle: string;
  blogUrl: string;
}

export function PublishConfirmation({ postTitle, blogUrl }: PublishConfirmationProps) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 600, margin: "0 auto" }}>
      <h2>Your post has been published</h2>
      <p>&quot;<strong>{postTitle}</strong>&quot; is now live.</p>
      <a
        href={blogUrl}
        style={{
          display: "inline-block",
          padding: "12px 24px",
          background: "#000",
          color: "#fff",
          textDecoration: "none",
          borderRadius: "6px",
        }}
      >
        View Post
      </a>
    </div>
  );
}
