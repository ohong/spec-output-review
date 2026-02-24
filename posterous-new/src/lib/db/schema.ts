import {
  pgTable,
  text,
  uuid,
  boolean,
  timestamp,
  integer,
  unique,
  index,
} from "drizzle-orm/pg-core";

// Better Auth manages the "user" and "session" tables.
// We reference user.id as TEXT.

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().unique(),
    subdomain: text("subdomain").notNull().unique(),
    blogTitle: text("blog_title").notNull().default("My Blog"),
    blogDescription: text("blog_description"),
    customDomain: text("custom_domain").unique(),
    customDomainVerified: boolean("custom_domain_verified")
      .notNull()
      .default(false),
    inboundEmail: text("inbound_email").notNull().unique(),
    defaultPublishTwitter: boolean("default_publish_twitter")
      .notNull()
      .default(true),
    defaultPublishLinkedin: boolean("default_publish_linkedin")
      .notNull()
      .default(true),
    defaultPublishBlog: boolean("default_publish_blog")
      .notNull()
      .default(true),
    notifyOnPublish: boolean("notify_on_publish").notNull().default(true),
    notifyOnFailure: boolean("notify_on_failure").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_profiles_subdomain").on(table.subdomain),
    index("idx_profiles_custom_domain").on(table.customDomain),
    index("idx_profiles_user_id").on(table.userId),
  ]
);

export const connectedAccounts = pgTable(
  "connected_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    platform: text("platform").notNull(), // 'twitter' | 'linkedin'
    platformUserId: text("platform_user_id").notNull(),
    platformUsername: text("platform_username").notNull(),
    platformAvatarUrl: text("platform_avatar_url"),
    accessTokenEncrypted: text("access_token_encrypted").notNull(),
    refreshTokenEncrypted: text("refresh_token_encrypted"),
    tokenExpiresAt: timestamp("token_expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("connected_accounts_user_platform").on(table.userId, table.platform),
    index("idx_connected_accounts_user_id").on(table.userId),
  ]
);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    rawContent: text("raw_content").notNull(),
    blogContent: text("blog_content").notNull(),
    twitterContent: text("twitter_content"), // JSON array string
    linkedinContent: text("linkedin_content"),
    seoDescription: text("seo_description"),
    status: text("status").notNull().default("pending_review"),
    source: text("source").notNull().default("web"),
    publishTwitter: boolean("publish_twitter").notNull().default(true),
    publishLinkedin: boolean("publish_linkedin").notNull().default(true),
    publishBlog: boolean("publish_blog").notNull().default(true),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    viewCount: integer("view_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("posts_user_slug").on(table.userId, table.slug),
    index("idx_posts_user_id").on(table.userId),
    index("idx_posts_status").on(table.status),
    index("idx_posts_published_at").on(table.publishedAt),
    index("idx_posts_slug").on(table.slug),
  ]
);

export const postMedia = pgTable(
  "post_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull(),
    userId: text("user_id").notNull(),
    r2Key: text("r2_key").notNull(),
    publicUrl: text("public_url").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull(),
    originalFilename: text("original_filename"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("idx_post_media_post_id").on(table.postId)]
);

export const platformPosts = pgTable(
  "platform_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull(),
    userId: text("user_id").notNull(),
    platform: text("platform").notNull(), // 'twitter' | 'linkedin' | 'blog'
    externalPostId: text("external_post_id"),
    externalUrl: text("external_url"),
    status: text("status").notNull().default("pending"),
    errorMessage: text("error_message"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_platform_posts_post_id").on(table.postId),
    index("idx_platform_posts_user_id").on(table.userId),
  ]
);

export const clickEvents = pgTable(
  "click_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull(),
    platform: text("platform").notNull(), // 'twitter' | 'linkedin'
    clickedAt: timestamp("clicked_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    ipHash: text("ip_hash"),
  },
  (table) => [
    index("idx_click_events_post_id").on(table.postId),
    index("idx_click_events_clicked_at").on(table.clickedAt),
  ]
);

export const emailVerifications = pgTable(
  "email_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull(),
    otp: text("otp").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    used: boolean("used").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_email_verifications_user_id").on(table.userId),
  ]
);
