import { TwitterApi } from "twitter-api-v2";
import { decrypt } from "@/lib/crypto";

interface TwitterPublishResult {
  externalPostId: string;
  externalUrl: string;
}

export async function publishToTwitter(
  accessTokenEncrypted: string,
  tweets: string[]
): Promise<TwitterPublishResult> {
  const accessToken = decrypt(accessTokenEncrypted);
  const client = new TwitterApi(accessToken);

  // Add numbering to tweets if more than one
  const numberedTweets = tweets.map((tweet, i) => {
    if (tweets.length > 1) {
      return `${tweet} (${i + 1}/${tweets.length})`;
    }
    return tweet;
  });

  // Post thread
  const thread = await client.v2.tweetThread(numberedTweets);
  const firstTweet = Array.isArray(thread) ? thread[0] : thread;
  const tweetId = firstTweet.data.id;

  return {
    externalPostId: tweetId,
    externalUrl: `https://twitter.com/i/web/status/${tweetId}`,
  };
}
