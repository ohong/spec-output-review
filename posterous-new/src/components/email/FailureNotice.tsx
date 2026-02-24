interface FailureNoticeProps {
  postTitle: string;
  platforms: string[];
}

export function FailureNotice({ postTitle, platforms }: FailureNoticeProps) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 600, margin: "0 auto" }}>
      <h2>Publishing failed</h2>
      <p>Your post &quot;<strong>{postTitle}</strong>&quot; failed to publish to: {platforms.join(", ")}.</p>
      <p>Please retry from your dashboard.</p>
    </div>
  );
}
