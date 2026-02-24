# Technical Specifications: Posterous (2026 Rebuild)

## 1. Overview

Posterous 2026 is an email-first, AI-enhanced cross-platform publishing tool for independent creators. Users email content to a personal address, and the platform automatically parses it, uses AI to reformat it for each connected platform (Twitter/X, LinkedIn, and a hosted blog), then publishes everywhere simultaneously. The core value proposition: write once in your email client, appear everywhere your audience lives — no dashboards, no copy-pasting, no reformatting.

---

## 2. Core Features

**Email Ingestion**
- Dedicated inbound email address per user (`username@post.yourdomain.com`)
- Parse subject line as post title, body as content, attachments as media
- Support plain text and HTML email bodies
- Extract inline images and file attachments (images, PDFs)
- Detect and queue posts from unverified senders with confirmation flow

**AI Content Optimization**
- Reformat email body into a Twitter/X thread (split at ~280 chars, preserve flow)
- Reformat email body into a LinkedIn post (professional tone, 1,300-char limit, hashtag suggestions)
- Publish full content to hosted blog with auto-generated excerpt and SEO meta description
- AI-generated title if subject line is blank
- Preview all three formatted versions before publishing

**Hosted Blog**
- Public blog at `username.posterous.app` (or custom domain)
- Chronological post listing with pagination
- Individual post pages with full content and images
- Auto-generated RSS feed at `/rss.xml`
- SEO meta tags (title, description, Open Graph, Twitter Card)

**Cross-Platform Publishing**
- Connect Twitter/X via OAuth 2.0
- Connect LinkedIn via OAuth 2.0
- Toggle which platforms receive each post (per-post or default settings)
- Publish to all enabled platforms on email receipt (or after preview approval)
- Store publish status and external post URLs per platform

**Web Dashboard**
- View all posts with status (draft, published, failed)
- Preview AI-formatted versions before publishing
- Manually trigger publish or re-publish failed posts
- Edit post content in web editor before publishing
- Manage connected social accounts
- View per-post analytics (blog views, platform link clicks)

**Analytics**
- Blog post view counts (server-side, no JS tracker required)
- Click-through tracking on platform posts via redirect links
- Dashboard summary: total posts, total views, posts this week

**Account & Settings**
- Email/password signup and login
- Custom blog subdomain selection
- Custom domain CNAME support
- Default platform publish toggles
- Email notification preferences (publish confirmation, failures)
- Export all posts as ZIP (markdown + images)

---

## 3. User Flows

### Signup Flow
1. User visits `/signup`, enters name, email, password, and desired subdomain (e.g., `alice`)
2. System validates subdomain availability via `GET /api/subdomains/check?slug=alice`
3. System creates account, sends verification email with 6-digit OTP
4. User enters OTP on `/verify-email`
5. System marks email verified, creates blog record at `alice.posterous.app`
6. Redirect to `/dashboard/connect` to connect social accounts

### Email-to-Publish Flow
1. User sends email to `alice@post.posterous.app` from their registered email address
2. Inbound webhook (Postmark) hits `POST /api/inbound/email`
3. System validates sender matches user's registered email
4. System stores raw email, extracts subject, body, attachments; uploads images to R2
5. System calls Claude claude-sonnet-4-5 to generate Twitter thread, LinkedIn post, SEO meta
6. System creates post record with status `pending_review`
7. System sends user an email: "Your post is ready — review and publish" with link to `/dashboard/posts/[id]/preview`
8. User visits preview page, sees three formatted versions side-by-side
9. User toggles platforms, clicks "Publish Now"
10. System publishes to blog (immediate), Twitter (API), LinkedIn (API)
11. System updates post status to `published`, stores external post URLs
12. System emails user: "Published! View your post: [blog URL]"

### Manual Web Post Flow
1. User visits `/dashboard/posts/new`
2. User types in rich-text editor (title + body), uploads images
3. User clicks "Generate Previews" — AI formats for each platform
4. User reviews previews, toggles platforms, clicks "Publish"
5. Same publish pipeline as email flow from step 10

### Connect Social Account Flow
1. User visits `/dashboard/settings/accounts`
2. Clicks "Connect Twitter/X" → OAuth redirect to Twitter
3. Twitter redirects to `/api/auth/callback/twitter` with code
4. System exchanges code for access token, stores encrypted in DB
5. Account shown as connected with username and avatar
6. Repeat for LinkedIn

### Custom Domain Flow
1. User visits `/dashboard/settings/domain`
2. Enters custom domain (e.g., `blog.alice.com`)
3. System shows CNAME record: `blog.alice.com → alice.posterous.app`
4. User adds CNAME in their DNS provider
5. User clicks "Verify" → system checks DNS via `dns.resolve()`
6. On success, system stores custom domain, serves blog on that domain

---

## 4. Tech Stack

| Category | Package | Version | Purpose |
|---|---|---|---|
| Framework | next | 15.3.2 | Full-stack React framework, App Router |
| Language | typescript | 5.8.3 | Strict type safety |
| Styling | tailwindcss | 4.1.6 | Utility-first CSS |
| UI Components | @shadcn/ui | 0.9.5 | Accessible component primitives |
| Icons | lucide-react | 0.511.0 | Icon set |
| Database | postgresql | 16 | Primary data store |
| ORM | drizzle-orm | 0.43.1 | Type-safe SQL ORM |
| DB Migrations | drizzle-kit | 0.31.1 | Schema migrations |
| Auth | better-auth | 1.2.7 | Email/password + OAuth sessions |
| Email Inbound | @postmark/postmark | 4.0.5 | Inbound email webhook parsing |
| Email Outbound | @postmark/postmark | 4.0.5 | Transactional emails |
| AI | @anthropic-ai/sdk | 0.52.0 | Claude claude-sonnet-4-5 for content formatting |
| File Storage | @aws-sdk/client-s3 | 3.787.0 | Cloudflare R2 (S3-compatible) image storage |
| Rich Text Editor | @tiptap/react | 2.11.5 | Web post editor |
| Rich Text Starter | @tiptap/starter-kit | 2.11.5 | Tiptap extensions bundle |
| Rich Text Images | @tiptap/extension-image | 2.11.5 | Image support in editor |
| Twitter API | twitter-api-v2 | 1.19.0 | Post threads to Twitter/X |
| LinkedIn API | axios | 1.9.0 | LinkedIn REST API calls |
| HTML Parser | node-html-parser | 7.0.1 | Parse inbound HTML email bodies |
| Markdown | turndown | 7.2.0 | Convert HTML email to Markdown |
| RSS | feed | 4.2.2 | Generate RSS XML |
| Validation | zod | 3.24.3 | Runtime schema validation |
| Forms | react-hook-form | 7.56.3 | Form state management |
| Form Validation | @hookform/resolvers | 3.10.0 | Zod + react-hook-form bridge |
| Date Formatting | date-fns | 4.1.0 | Human-readable dates |
| Crypto | node built-in | — | Token encryption (AES-256-GCM) |
| DNS | node built-in | — | Custom domain verification |
| Deployment | vercel | — | Hosting, edge functions |
| Object Storage | Cloudflare R2 | — | Image and attachment storage |
| Email Service | Postmark | — | Inbound + outbound email |

---

## 5. Project Structure

```
posterous/
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root layout, fonts, global providers
│   │   ├── page.tsx                            # Landing page (/)
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx                    # Login page
│   │   │   ├── signup/
│   │   │   │   └── page.tsx                    # Signup page
│   │   │   └── verify-email/
│   │   │       └── page.tsx                    # OTP verification page
│   │   ├── (app)/
│   │   │   ├── layout.tsx                      # App shell: sidebar + topbar
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx                    # Dashboard overview
│   │   │   ├── dashboard/connect/
│   │   │   │   └── page.tsx                    # Onboarding: connect social accounts
│   │   │   ├── dashboard/posts/
│   │   │   │   ├── page.tsx                    # Posts list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx                # New post web editor
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx                # Post detail / edit
│   │   │   │       └── preview/
│   │   │   │           └── page.tsx            # AI preview + publish
│   │   │   └── dashboard/settings/
│   │   │       ├── page.tsx                    # General settings
│   │   │       ├── accounts/
│   │   │       │   └── page.tsx                # Connected social accounts
│   │   │       └── domain/
│   │   │           └── page.tsx                # Custom domain setup
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...all]/
│   │   │   │       └── route.ts                # Better Auth catch-all handler
│   │   │   ├── inbound/
│   │   │   │   └── email/
│   │   │   │       └── route.ts                # Postmark inbound webhook
│   │   │   ├── posts/
│   │   │   │   ├── route.ts                    # GET list, POST create
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts                # GET, PATCH, DELETE post
│   │   │   │       ├── preview/
│   │   │   │       │   └── route.ts            # POST regenerate AI previews
│   │   │   │       └── publish/
│   │   │   │           └── route.ts            # POST publish to platforms
│   │   │   ├── subdomains/
│   │   │   │   └── check/
│   │   │   │       └── route.ts                # GET check subdomain availability
│   │   │   ├── upload/
│   │   │   │   └── route.ts                    # POST upload image → R2
│   │   │   ├── analytics/
│   │   │   │   └── route.ts                    # GET dashboard analytics summary
│   │   │   ├── export/
│   │   │   │   └── route.ts                    # GET export posts as ZIP
│   │   │   └── domain/
│   │   │       ├── route.ts                    # POST save custom domain
│   │   │       └── verify/
│   │   │           └── route.ts                # POST verify DNS CNAME
│   │   └── blog/
│   │       └── [subdomain]/
│   │           ├── page.tsx                    # Public blog index
│   │           ├── [slug]/
│   │           │   └── page.tsx                # Public post page
│   │           └── rss.xml/
│   │               └── route.ts                # RSS feed
│   ├── components/
│   │   ├── ui/                                 # shadcn/ui generated components
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx                     # App sidebar navigation
│   │   │   ├── Topbar.tsx                      # App topbar with user menu
│   │   │   └── PublicBlogHeader.tsx            # Blog header with title/nav
│   │   ├── posts/
│   │   │   ├── PostsTable.tsx                  # Sortable posts data table
│   │   │   ├── PostEditor.tsx                  # Tiptap rich text editor wrapper
│   │   │   ├── PreviewPanel.tsx                # Three-column AI preview display
│   │   │   ├── PlatformToggle.tsx              # Toggle switches for platforms
│   │   │   └── PostCard.tsx                    # Public blog post card
│   │   ├── analytics/
│   │   │   └── AnalyticsSummary.tsx            # Dashboard stats cards
│   │   ├── settings/
│   │   │   ├── ConnectedAccount.tsx            # Social account row with disconnect
│   │   │   └── DomainSetup.tsx                 # CNAME instructions + verify button
│   │   └── email/
│   │       ├── PublishConfirmation.tsx         # Email template: post published
│   │       ├── ReviewPrompt.tsx                # Email template: review your post
│   │       └── FailureNotice.tsx               # Email template: publish failed
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts                        # Drizzle client singleton
│   │   │   └── schema.ts                       # All Drizzle table definitions
│   │   ├── auth/
│   │   │   └── index.ts                        # Better Auth server config
│   │   ├── ai/
│   │   │   └── formatter.ts                    # Claude API calls for content formatting
│   │   ├── email/
│   │   │   ├── inbound.ts                      # Parse Postmark inbound payload
│   │   │   └── outbound.ts                     # Send transactional emails via Postmark
│   │   ├── publishing/
│   │   │   ├── twitter.ts                      # Twitter API: post thread
│   │   │   ├── linkedin.ts                     # LinkedIn API: post update
│   │   │   └── blog.ts                         # Blog publish (DB write + cache bust)
│   │   ├── storage/
│   │   │   └── r2.ts                           # R2 upload/delete helpers
│   │   ├── crypto.ts                           # AES-256-GCM encrypt/decrypt for tokens
│   │   ├── slug.ts                             # Slug generation + collision resolution
│   │   ├── rss.ts                              # RSS feed builder
│   │   └── analytics.ts                        # View count increment + summary query
│   ├── middleware.ts                            # Auth guard for /dashboard routes
│   └── types/
│       └── index.ts                            # Shared TypeScript types
├── drizzle/
│   └── migrations/                             # Auto-generated migration files
├── public/
│   └── og-default.png                          # Default Open Graph image
├── drizzle.config.ts                           # Drizzle Kit config
├── next.config.ts                              # Next.js config (subdomain routing)
├── tailwind.config.ts                          # Tailwind v4 config
├── .env.example                                # Environment variable template
└── package.json
```

---

## 6. Database Schema

```sql
-- Users managed by Better Auth (auth_users table created by Better Auth)
-- We extend with a profiles table

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
  subdomain TEXT NOT NULL UNIQUE,
  blog_title TEXT NOT NULL DEFAULT 'My Blog',
  blog_description TEXT,
  custom_domain TEXT UNIQUE,
  custom_domain_verified BOOLEAN NOT NULL DEFAULT FALSE,
  inbound_email TEXT NOT NULL UNIQUE, -- e.g. alice@post.posterous.app
  default_publish_twitter BOOLEAN NOT NULL DEFAULT TRUE,
  default_publish_linkedin BOOLEAN NOT NULL DEFAULT TRUE,
  default_publish_blog BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_publish BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_failure BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_subdomain ON profiles(subdomain);
CREATE INDEX idx_profiles_custom_domain ON profiles(custom_domain);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);

CREATE TABLE connected_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('twitter', 'linkedin')),
  platform_user_id TEXT NOT NULL,
  platform_username TEXT NOT NULL,
  platform_avatar_url TEXT,
  access_token_encrypted TEXT NOT NULL,   -- AES-256-GCM encrypted
  refresh_token_encrypted TEXT,           -- AES-256-GCM encrypted
  token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, platform)
);

CREATE INDEX idx_connected_accounts_user_id ON connected_accounts(user_id);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  raw_content TEXT NOT NULL,              -- Original email/editor HTML
  blog_content TEXT NOT NULL,            -- Processed markdown for blog
  twitter_content TEXT,                  -- AI-formatted Twitter thread JSON array
  linkedin_content TEXT,                 -- AI-formatted LinkedIn post text
  seo_description TEXT,                  -- AI-generated meta description
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'draft', 'published', 'failed')),
  source TEXT NOT NULL DEFAULT 'web'
    CHECK (source IN ('email', 'web')),
  publish_twitter BOOLEAN NOT NULL DEFAULT TRUE,
  publish_linkedin BOOLEAN NOT NULL DEFAULT TRUE,
  publish_blog BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, slug)
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at DESC);
CREATE INDEX idx_posts_slug ON posts(slug);

CREATE TABLE post_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  r2_key TEXT NOT NULL,                  -- R2 object key
  public_url TEXT NOT NULL,              -- CDN URL
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  original_filename TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_post_media_post_id ON post_media(post_id);

CREATE TABLE platform_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('twitter', 'linkedin', 'blog')),
  external_post_id TEXT,                 -- Platform's post ID
  external_url TEXT,                     -- Direct link to published post
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'published', 'failed')),
  error_message TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_platform_posts_post_id ON platform_posts(post_id);
CREATE INDEX idx_platform_posts_user_id ON platform_posts(user_id);

CREATE TABLE click_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('twitter', 'linkedin')),
  clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_hash TEXT                           -- SHA-256 of IP for dedup, no PII stored
);

CREATE INDEX idx_click_events_post_id ON click_events(post_id);
CREATE INDEX idx_click_events_clicked_at ON click_events(clicked_at DESC);

CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  otp TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_email_verifications_user_id ON email_verifications(user_id);
```

---

## 7. API Routes

### POST /api/inbound/email
Auth: Postmark webhook secret header (`X-Postmark-Signature` verified)
Request: Postmark inbound JSON payload (multipart parsed by Postmark)
Response 200: `{ received: true }`
Behavior:
- Verify `X-Postmark-Signature` matches `POSTMARK_WEBHOOK_SECRET`
- Extract `From` email, match to `profiles.inbound_email` → find user
- If sender email not in user's verified emails, send confirmation email and return 200
- Parse subject → title (blank subject → AI-generated title)
- Parse HTML body via `node-html-parser`, convert to Markdown via `turndown`
- Extract inline images and attachments, upload each to R2, store in `post_media`
- Replace inline image `src` with R2 public URLs in content
- Call `formatter.ts` → Claude claude-sonnet-4-5 to generate `twitter_content`, `linkedin_content`, `seo_description`
- Insert post with `status = 'pending_review'`, `source = 'email'`
- Copy user's default platform toggles to post
- Send "review your post" email with link to `/dashboard/posts/[id]/preview`

### GET /api/posts
Auth: Required (session cookie)
Request: Query params `?status=published&page=1&limit=20`
Response 200: `{ posts: Post[], total: number, page: number }`
Behavior: Return paginated posts for authenticated user, ordered by `created_at DESC`

### POST /api/posts
Auth: Required
Request: `{ title: string, rawContent: string, publishTwitter?: boolean, publishLinkedin?: boolean, publishBlog?: boolean }`
Response 201: `{ id: string, slug: string, status: string }`
Behavior:
- Generate slug from title, resolve collisions
- Call Claude to format content
- Insert post with `status = 'pending_review'`, `source = 'web'`

### GET /api/posts/[id]
Auth: Required (must own post)
Response 200: Full `Post` object with `platform_posts` and `post_media`

### PATCH /api/posts/[id]
Auth: Required (must own post)
Request: `{ title?: string, rawContent?: string, blogContent?: string, twitterContent?: string, linkedinContent?: string, publishTwitter?: boolean, publishLinkedin?: boolean, publishBlog?: boolean, status?: "draft" | "pending_review" }`
Response 200: Updated `Post` object
Behavior: Update only provided fields; regenerate slug if title changes (collision-safe)

### DELETE /api/posts/[id]
Auth: Required (must own post)
Response 204: Empty
Behavior: Delete post, associated `platform_posts`, `post_media` (delete R2 objects), `click_events`

### POST /api/posts/[id]/preview
Auth: Required (must own post)
Request: `{}` (empty — regenerates from existing `raw_content`)
Response 200: `{ twitterContent: string[], linkedinContent: string, seoDescription: string }`
Behavior: Re-call Claude with current `raw_content`, update post record, return new previews

### POST /api/posts/[id]/publish
Auth: Required (must own post)
Request: `{ publishTwitter: boolean, publishLinkedin: boolean, publishBlog: boolean }`
Response 200: `{ platformPosts: PlatformPost[] }`
Behavior:
- Update post's platform toggles
- For each enabled platform, call respective publisher in parallel (`Promise.allSettled`)
- Insert `platform_posts` rows with status `published` or `failed`
- If blog enabled: set `posts.status = 'published'`, set `published_at`
- If any platform fails: set that `platform_post.status = 'failed'`, store `error_message`
- Overall `posts.status = 'published'` if blog published, else `'failed'`
- Send publish confirmation email (or failure notice)

### GET /api/subdomains/check
Auth: None
Request: Query `?slug=alice`
Response 200: `{ available: boolean }`
Behavior: Query `profiles` table, also check reserved words list (`['www', 'api', 'blog', 'post', 'admin', 'app', 'mail', 'rss']`)

### POST /api/upload
Auth: Required
Request: `FormData` with `file` field (image, max 10MB)
Response 201: `{ url: string, r2Key: string }`
Behavior: Validate MIME type (jpeg/png/gif/webp), upload to R2 under `uploads/{userId}/{uuid}.{ext}`, return public URL

### GET /api/analytics
Auth: Required
Response 200: `{ totalPosts: number, publishedPosts: number, totalViews: number, postsThisWeek: number, topPosts: { id, title, viewCount, slug }[] }`

### POST /api/domain
Auth: Required
Request: `{ domain: string }`
Response 200: `{ domain: string, cnameTarget: string }`
Behavior: Validate domain format, store in `profiles.custom_domain`, set `custom_domain_verified = false`

### POST /api/domain/verify
Auth: Required
Response 200: `{ verified: boolean }`
Behavior: DNS lookup `CNAME` for `profiles.custom_domain`, check it resolves to `{subdomain}.posterous.app`, set `custom_domain_verified = true` on match

### GET /api/export
Auth: Required
Response 200: ZIP file stream (`Content-Type: application/zip`)
Behavior: Fetch all user posts, convert each to Markdown file with frontmatter, bundle with images list, stream ZIP

### GET /blog/[subdomain]/rss.xml
Auth: None
Response 200: RSS XML
Behavior: Fetch 20 most recent published posts for subdomain, build RSS feed via `feed` library

---

## 8. Pages & UI

### / (Landing Page)
Route: `/`
Layout: Full-width, centered hero
Components:
- `HeroSection`: Headline "Email once. Publish everywhere.", subheadline, email demo animation showing email → Twitter + LinkedIn + Blog
- `HowItWorks`: 3-step visual (1. Send email, 2. AI formats it, 3. Published everywhere)
- `FeatureGrid`: 4 cards (Email-first, AI formatting, Cross-posting, Hosted blog)
- `CTASection`: "Start publishing free" → `/signup`
- `Footer`: Links (Privacy, Terms, GitHub)
States: Static, no loading states

### /signup
Route: `/signup`
Layout: Centered card, 480px wide
Components:
- `SignupForm`: Fields: Full name, Email, Password (min 8 chars), Subdomain (with live availability check debounced 400ms showing ✓/✗)
- Subdomain preview: `yourinput.posterous.app` shown below field
- Submit button: "Create account"
States:
- Default: Empty form
- Subdomain checking: Spinner next to subdomain field
- Subdomain taken: Red text "Already taken"
- Submitting: Button disabled + spinner
- Error: Toast "Something went wrong, try again"
- Success: Redirect to `/verify-email`

### /verify-email
Route: `/verify-email`
Layout: Centered card
Components:
- `OTPInput`: 6 individual digit inputs, auto-advance on input
- "Resend code" link (enabled after 60s countdown)
States:
- Default: Empty OTP inputs
- Invalid OTP: Red border + "Incorrect code, try again"
- Expired: "Code expired — " + resend link
- Success: Redirect to `/dashboard/connect`

### /login
Route: `/login`
Layout: Centered card
Components:
- `LoginForm`: Email, Password fields, "Sign in" button, "Forgot password?" link, "Create account" link
States:
- Default: Empty
- Submitting: Button spinner
- Error: "Invalid email or password" inline message
- Success: Redirect to `/dashboard`

### /dashboard (Overview)
Route: `/(app)/dashboard`
Layout: Sidebar (240px) + main content
Sidebar links: Dashboard, Posts, New Post, Settings
Components:
- `AnalyticsSummary`: 4 stat cards (Total Posts, Published, Total Views, This Week)
- `RecentPostsTable`: Last 5 posts with status badge and "View" link
- `QuickPublishBanner`: "Your email address: alice@post.posterous.app" with copy button
States:
- Loading: Skeleton cards (4) + skeleton table rows (5)
- Empty (no posts): Illustration + "Send your first email to alice@post.posterous.app"
- Error: Toast "Failed to load dashboard" + retry button
- Success: Stats + recent posts

### /dashboard/connect (Onboarding)
Route: `/(app)/dashboard/connect`
Layout: Centered stepper (no sidebar on this page)
Components:
- `ConnectStep`: Twitter connect button (OAuth), LinkedIn connect button (OAuth)
- "Skip for now" link → `/dashboard`
- Connected state per platform: Green checkmark + platform username
States:
- Default: Both buttons unconnected
- Connecting: Button spinner during OAuth redirect
- Connected: Button replaced with connected account row
- Skip: Redirect to `/dashboard`

### /dashboard/posts
Route: `/(app)/dashboard/posts`
Layout: Sidebar + main
Components:
- `PageHeader`: "Posts" title + "New Post" button → `/dashboard/posts/new`
- `StatusFilter`: Tab bar (All | Pending Review | Published | Draft | Failed)
- `PostsTable`: Columns [Title, Status badge, Source (email/web), Platforms (icons), Created, Actions (Preview, Edit, Delete)]
- Pagination: 20 per page, prev/next buttons
States:
- Loading: 5 skeleton rows
- Empty: "No posts yet — send an email to publish your first post"
- Error: "Failed to load posts" + retry
- Success: Paginated table

### /dashboard/posts/new
Route: `/(app)/dashboard/posts/new`
Layout: Sidebar + full-width editor
Components:
- `TitleInput`: Large text input for post title
- `PostEditor`: Tiptap editor with toolbar (Bold, Italic, Link, H2, H3, Bullet list, Image upload)
- `PlatformToggle`: Three toggles (Twitter, LinkedIn, Blog) with default from user settings
- "Generate Previews" button → calls `POST /api/posts` then redirects to preview page
States:
- Default: Empty editor
- Generating: Button spinner, "AI is formatting your post…"
- Error: Toast "Failed to generate previews"
- Success: Redirect to `/dashboard/posts/[id]/preview`

### /dashboard/posts/[id]/preview
Route: `/(app)/dashboard/posts/[id]/preview`
Layout: Sidebar + three-column preview
Components:
- `PreviewPanel`: Three columns side by side:
  - **Blog**: Rendered markdown preview with title and content
  - **Twitter**: Thread preview showing numbered tweets with character counts
  - **LinkedIn**: Post preview with hashtags, character count
- `PlatformToggle`: Enable/disable each column
- "Regenerate" button → `POST /api/posts/[id]/preview`
- "Publish Now" button → `POST /api/posts/[id]/publish`
- "Save as Draft" button → `PATCH /api/posts/[id]` with `status: 'draft'`
States:
- Loading: Skeleton columns
- Regenerating: Spinner overlay on columns
- Publishing: Button spinner, "Publishing…"
- Partial failure: Warning banner "Twitter failed — blog and LinkedIn published. Retry Twitter?"
- Full success: Redirect to `/dashboard/posts/[id]` with success toast

### /dashboard/posts/[id]
Route: `/(app)/dashboard/posts/[id]`
Layout: Sidebar + main
Components:
- `PostHeader`: Title, status badge, published date
- `PlatformStatus`: Row per platform with status (published/failed/skipped), external link, retry button for failed
- `PostStats`: View count, click counts per platform
- Edit button → `/dashboard/posts/new` pre-filled (reuses editor, PATCH on save)
- Delete button → confirmation dialog → `DELETE /api/posts/[id]`
States:
- Loading: Skeleton
- Error: "Post not found" with back link
- Success: Full post detail

### /dashboard/settings
Route: `/(app)/dashboard/settings`
Layout: Sidebar + settings form
Components:
- `BlogSettingsForm`: Blog title, blog description, save button
- `EmailAddressDisplay`: Read-only inbound email with copy button
- `ExportButton`: "Export all posts" → `GET /api/export` → downloads ZIP
- `NotificationToggles`: Notify on publish, notify on failure
States:
- Loading: Skeleton form
- Saving: Button spinner
- Success: Toast "Settings saved"
- Error: Toast "Failed to save"

### /dashboard/settings/accounts
Route: `/(app)/dashboard/settings/accounts`
Layout: Sidebar + list
Components:
- `ConnectedAccount` (per platform): Platform icon, username, avatar, "Disconnect" button
- "Connect Twitter/X" button (if not connected)
- "Connect LinkedIn" button (if not connected)
States:
- Loading: Skeleton rows
- Disconnecting: Spinner on button
- Success: Account removed from list
- Error: Toast "Failed to disconnect"

### /dashboard/settings/domain
Route: `/(app)/dashboard/settings/domain`
Layout: Sidebar + form
Components:
- `DomainSetup`:
  - Current subdomain display: `alice.posterous.app`
  - Custom domain input field + "Save" button
  - CNAME instructions (shown after domain saved): `CNAME blog.alice.com → alice.posterous.app`
  - "Verify DNS" button → `POST /api/domain/verify`
  - Verified badge (green) or Pending badge (yellow)
States:
- Default: No custom domain
- Saved, unverified: CNAME instructions shown
- Verifying: Spinner on verify button
- Verified: Green "✓ Verified" badge
- Verification failed: "DNS not yet propagated — try again in a few minutes"

### /blog/[subdomain] (Public Blog Index)
Route: `/blog/[subdomain]`
Layout: Minimal public layout, `PublicBlogHeader` with blog title
Components:
- `BlogHeader`: Blog title, description
- `PostCard` list: Title, excerpt (first 160 chars), published date, read more link
- Pagination: 10 posts per page
- RSS link in `<head>` and footer
States:
- Loading: Server-rendered (SSR), no client loading state
- Empty: "No posts yet"
- 404: Blog not found → "This blog doesn't exist"
- Success: Post list

### /blog/[subdomain]/[slug] (Public Post)
Route: `/blog/[subdomain]/[slug]`
Layout: Minimal public layout
Components:
- `PostHeader`: Title, published date
- `PostBody`: Rendered Markdown content with images
- `PostFooter`: Blog name link back to index, RSS link
- Increment `view_count` server-side on render
States:
- Loading: Server-rendered
- 404: "Post not found"
- Success: Full post

---

## 9. Authentication

**Provider:** Better Auth with email/password strategy
**Session:** Cookie-based (`better-auth.session`), 30-day expiry, `httpOnly`, `sameSite: lax`
**Email verification:** Custom OTP flow (6-digit code, 15-minute expiry) stored in `email_verifications` table; Better Auth's built-in verification disabled in favor of this custom flow
**OAuth:** Better Auth social providers for Twitter (OAuth 2.0 PKCE) and LinkedIn (OAuth 2.0); tokens stored encrypted in `connected_accounts`, NOT in Better Auth's session

**Protected routes:** `src/middleware.ts` checks for valid Better Auth session on all `/dashboard/*` and `/api/*` routes (except `/api/auth/*`, `/api/inbound/*`, `/blog/*`). Unauthenticated requests redirect to `/login`.

**Inbound email auth:** Webhook authenticated by `X-Postmark-Signature` HMAC header, not session-based.

**Token encryption:** OAuth access/refresh tokens encrypted with AES-256-GCM before DB storage. Key from `TOKEN_ENCRYPTION_KEY` env var (32-byte hex). Nonce stored prepended to ciphertext.

---

## 10. Implementation Notes

### Slug Generation
Input: post title string
Process: `toLowerCase()` → replace non-alphanumeric with `-` → collapse multiple hyphens → trim leading/trailing hyphens → max 80 chars
Collision: Query `posts` where `user_id = ? AND slug LIKE '{base}%'`, collect existing slugs, append `-2`, `-3`, etc. until unique

### AI Content Formatting (Claude claude-sonnet-4-5)
Single API call with structured output. System prompt instructs Claude to return JSON:
```json
{
  "twitterThread": ["tweet 1 text", "tweet 2 text"],
  "linkedinPost": "full linkedin text with hashtags",
  "seoDescription": "150-char meta description",
  "suggestedTitle": "title if original was blank"
}
```
Twitter thread rules: Each tweet ≤ 280 chars, split at sentence boundaries, first tweet includes title, thread numbered (1/N) automatically added by publisher. LinkedIn rules: Max 1,300 chars, 3-5 relevant hashtags appended, professional but personal tone. Temperature: 0.7. Max tokens: 2000.

### Inbound Email Routing
Postmark MX records point `post.posterous.app` to Postmark's inbound servers. Postmark routes all mail to `POST /api/inbound/email`. The `To` field contains `username@post.posterous.app` — extract username, look up `profiles.inbound_email`, find user. If `To` doesn't match any profile, return 200 (silently discard).

### Twitter Thread Publishing
Use `twitter-api-v2` `v2.tweetThread()` method. Pass array of tweet strings. Store the ID of the first tweet as `external_post_id`, construct URL as `https://twitter.com/i/web/status/{id}`.

### LinkedIn Publishing
POST to `https://api.linkedin.com/v2/ugcPosts` with `author: urn:li:person:{platformUserId}`, `lifecycleState: PUBLISHED`, `specificContent.com.linkedin.ugc.ShareContent.shareCommentary.text: linkedinContent`. Store `id` from response as `external_post_id`.

### Custom Domain Serving
`next.config.ts` rewrites: if request `Host` header matches any `profiles.custom_domain` (verified), rewrite to `/blog/[subdomain]/*`. Middleware reads `Host`, queries DB for matching custom domain, sets `x-subdomain` header for downstream use. Cache custom domain → subdomain mapping in memory with 5-minute TTL.

### View Count
On `GET /blog/[subdomain]/[slug]` server render: fire-and-forget `UPDATE posts SET view_count = view_count + 1`. No deduplication (simple counter). For click tracking: platform post links go through `/r/[postId]/[platform]` redirect route that logs `click_events` then 302 redirects to `external_url`.

### Email Attachment Handling
Postmark delivers attachments as base64 in JSON payload. For each attachment: decode base64, validate MIME type, upload to R2 at `attachments/{userId}/{postId}/{filename}`. Insert `post_media` row. Inline images (Content-ID references) are matched by CID in HTML body and replaced with R2 URLs.

### Export ZIP
Use Node.js `zlib` + `stream` to build ZIP in memory. Each post becomes `posts/{slug}.md` with YAML frontmatter (title, date, platforms). Include `README.md` with export date and image URL list. Stream response with `Content-Disposition: attachment; filename="posterous-export.zip"`.

### Reserved Subdomains
Blocked at signup: `['www', 'api', 'blog', 'post', 'admin', 'app', 'mail', 'rss', 'static', 'cdn', 'help', 'support', 'status', 'about', 'team', 'pricing', 'login', 'signup', 'dashboard']`

---

## 11. Environment Variables

```bash
# .env.example

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/posterous

# Better Auth
BETTER_AUTH_SECRET=                    # openssl rand -hex 32
BETTER_AUTH_URL=http://localhost:3000  # Full URL of app (no trailing slash)

# Postmark (email)
POSTMARK_SERVER_TOKEN=                 # From Postmark server settings
POSTMARK_WEBHOOK_SECRET=               # From Postmark inbound webhook settings
POSTMARK_FROM_EMAIL=hello@posterous.app
POSTMARK_INBOUND_DOMAIN=post.posterous.app

# Anthropic AI
ANTHROPIC_API_KEY=                     # From console.anthropic.com

# Cloudflare R2
R2_ACCOUNT_ID=                         # Cloudflare account ID
R2_ACCESS_KEY_ID=                      # R2 API token access key
R2_SECRET_ACCESS_KEY=                  # R2 API token secret
R2_BUCKET_NAME=posterous-media
R2_PUBLIC_URL=https://media.posterous.app  # R2 public bucket URL or custom domain

# Twitter/X OAuth
TWITTER_CLIENT_ID=                     # From developer.twitter.com
TWITTER_CLIENT_SECRET=                 # From developer.twitter.com

# LinkedIn OAuth
LINKEDIN_CLIENT_ID=                    # From linkedin.com/developers
LINKEDIN_CLIENT_SECRET=                # From linkedin.com/developers

# Token encryption
TOKEN_ENCRYPTION_KEY=                  # openssl rand -hex 32 (32 bytes = 64 hex chars)

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BLOG_DOMAIN=posterous.app  # Used for subdomain construction
```

---

## 12. Getting Started

```bash
# 1. Clone and install
git clone https://github.com/yourorg/posterous
cd posterous
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env and fill in all values

# 3. Start PostgreSQL (if running locally)
docker run -d \
  --name posterous-db \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=posterous \
  -p 5432:5432 \
  postgres:16

# 4. Run database migrations
npx drizzle-kit push

# 5. Start development server
npm run dev

# App runs at http://localhost:3000
# Blog preview: http://localhost:3000/blog/[subdomain]

# 6. Set up Postmark inbound (for email posting)
# - Create a Postmark account and server
# - Add MX record: post.yourdomain.com → inbound.postmarkapp.com (priority 10)
# - Set inbound webhook URL to: https://yourdomain.com/api/inbound/email
# - Set POSTMARK_WEBHOOK_SECRET to the webhook token Postmark provides

# 7. Set up Cloudflare R2
# - Create R2 bucket named posterous-media
# - Enable public access, set R2_PUBLIC_URL to the public bucket URL
# - Create API token with R2 read/write permissions

# 8. Register Twitter and LinkedIn OAuth apps
# - Twitter: developer.twitter.com → create app → OAuth 2.0
#   Callback URL: http://localhost:3000/api/auth/callback/twitter
# - LinkedIn: linkedin.com/developers → create app → OAuth 2.0
#   Callback URL: http://localhost:3000/api/auth/callback/linkedin
```