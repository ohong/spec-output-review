import axios from "axios";
import { decrypt } from "@/lib/crypto";

interface LinkedInPublishResult {
  externalPostId: string;
  externalUrl: string;
}

export async function publishToLinkedIn(
  accessTokenEncrypted: string,
  platformUserId: string,
  content: string
): Promise<LinkedInPublishResult> {
  const accessToken = decrypt(accessTokenEncrypted);

  const response = await axios.post(
    "https://api.linkedin.com/v2/ugcPosts",
    {
      author: `urn:li:person:${platformUserId}`,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: {
            text: content,
          },
          shareMediaCategory: "NONE",
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    }
  );

  const postId = response.data.id;

  return {
    externalPostId: postId,
    externalUrl: `https://www.linkedin.com/feed/update/${postId}`,
  };
}
