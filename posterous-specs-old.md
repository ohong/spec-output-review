# Technical Specifications: Posterous (OLD)

## Product Overview

Posterous 2026 is an AI-enhanced email-to-publishing platform that transforms email content into optimized posts across multiple social platforms. Users send content to a dedicated email address, and AI automatically reformats and publishes to Twitter, LinkedIn, and a personal blog with platform-specific optimization. The target user is newsletter creators and personal brand builders who want seamless cross-platform distribution without manual reformatting or platform lock-in.

Core user flow: (1) User emails content to their dedicated address, (2) AI parses and optimizes content for each connected platform, (3) Content publishes automatically with platform-specific formatting, (4) User receives confirmation with performance links, (5) User views analytics in web dashboard.

## Tech Stack

- **Frontend**: Next.js 15 with App Router for modern React patterns and excellent SEO/performance
- **Backend/Database**: Supabase for real-time database, authentication, and edge functions with built-in email triggers
- **Authentication**: Supabase Auth with OAuth for Twitter/LinkedIn API access
- **External Services**: OpenAI GPT-4 for content optimization, Twitter API v2, LinkedIn API, Resend for email processing
- **Deployment**: Vercel for seamless Next.js deployment with edge functions and global CDN
- **Email Processing**: Supabase edge functions triggered by incoming emails via Resend webhook integration

## Data Models

The **users** table stores user profiles with UUID primary key, email address, subscription status, created timestamp, and platform connection flags. Each user has a unique posting email address generated at signup.

The **platform_connections** table links users to their social accounts with user_id foreign key, platform type (twitter/linkedin/blog), access tokens, account handles, connection status, and last sync timestamp.

The **posts** table contains all published content with UUID, user_id foreign key, original email content, AI-optimized versions per platform, publication timestamps, source email metadata, and processing status flags.

The **analytics** table tracks post performance with post_id foreign key, platform type, engagement metrics (views, likes, shares), click-through rates, and hourly timestamp snapshots for trend analysis.

The **email_processing_queue** table manages incoming emails with unique email ID, user_id, raw email content, processing status, error messages, and retry counts for reliable delivery.

## API Endpoints

**User Management**: GET/POST /api/users for profile management, POST /api/users/connect-platform for OAuth flows, DELETE /api/users/disconnect-platform for removing connections.

**Content Processing**: POST /api/email/webhook for Resend email ingestion, GET /api/posts for user's published content, POST /api/posts/retry for failed publications.

**Analytics**: GET /api/analytics/posts for individual post metrics, GET /api/analytics/dashboard for aggregate user statistics, GET /api/analytics/platforms for cross-platform performance comparison.

**Platform Integration**: POST /api/publish/twitter for Twitter posting, POST /api/publish/linkedin for LinkedIn publishing, POST /api/publish/blog for blog content creation.

## Key Features

**Email-to-Multi-Platform Publishing** accepts emails at user-specific addresses, extracts content and attachments, then uses AI to reformat for Twitter (thread optimization), LinkedIn (professional tone), and blog (long-form structure) with automatic publishing to connected accounts.

**AI Content Optimization** analyzes email content context and applies platform-specific enhancements including hashtag suggestions for Twitter, professional language for LinkedIn, SEO optimization for blogs, and image alt-text generation for accessibility.

**Real-Time Publishing Dashboard** displays all published content in a unified timeline view with platform-specific performance metrics, publishing status indicators, and quick republish options for failed posts.

**Cross-Platform Analytics** aggregates engagement data from all connected platforms into unified metrics showing total reach, engagement rates, best-performing content types, and optimal posting times across platforms.

**Smart Content Parsing** intelligently handles email attachments by uploading images to appropriate platforms, converting documents to readable formats, and extracting key quotes or data points for social media optimization.

## User Flows

**Initial Setup Flow**: User signs up with email, receives unique posting address (user123@posterous.app), connects Twitter/LinkedIn via OAuth, sends test email to verify functionality, receives confirmation with published links across platforms, and accesses dashboard to view first post analytics.

**Daily Publishing Flow**: User composes email with content and images, sends to personal posting address, receives processing confirmation within 30 seconds, AI optimizes content for each platform (Twitter thread, LinkedIn post, blog article), content publishes automatically to connected accounts, user gets email summary with links and initial engagement metrics.

**Analytics Review Flow**: User opens dashboard to view recent posts performance, filters by platform or date range, identifies top-performing content patterns, exports data for external analysis, adjusts future content strategy based on engagement insights, and optionally republishes high-performing content to additional platforms.