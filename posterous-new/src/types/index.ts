export type PostStatus = "pending_review" | "draft" | "published" | "failed";
export type PostSource = "email" | "web";
export type Platform = "twitter" | "linkedin" | "blog";
export type PlatformPostStatus = "pending" | "published" | "failed";

export interface Post {
  id: string;
  userId: string;
  title: string;
  slug: string;
  rawContent: string;
  blogContent: string;
  twitterContent: string | null;
  linkedinContent: string | null;
  seoDescription: string | null;
  status: PostStatus;
  source: PostSource;
  publishTwitter: boolean;
  publishLinkedin: boolean;
  publishBlog: boolean;
  publishedAt: Date | null;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformPost {
  id: string;
  postId: string;
  userId: string;
  platform: Platform;
  externalPostId: string | null;
  externalUrl: string | null;
  status: PlatformPostStatus;
  errorMessage: string | null;
  publishedAt: Date | null;
  createdAt: Date;
}

export interface PostMedia {
  id: string;
  postId: string;
  userId: string;
  r2Key: string;
  publicUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  originalFilename: string | null;
  createdAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  subdomain: string;
  blogTitle: string;
  blogDescription: string | null;
  customDomain: string | null;
  customDomainVerified: boolean;
  inboundEmail: string;
  defaultPublishTwitter: boolean;
  defaultPublishLinkedin: boolean;
  defaultPublishBlog: boolean;
  notifyOnPublish: boolean;
  notifyOnFailure: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectedAccount {
  id: string;
  userId: string;
  platform: "twitter" | "linkedin";
  platformUserId: string;
  platformUsername: string;
  platformAvatarUrl: string | null;
  tokenExpiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalyticsSummary {
  totalPosts: number;
  publishedPosts: number;
  totalViews: number;
  postsThisWeek: number;
  topPosts: { id: string; title: string; viewCount: number; slug: string }[];
}

export interface AIFormatResult {
  twitterThread: string[];
  linkedinPost: string;
  seoDescription: string;
  suggestedTitle?: string;
}
