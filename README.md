# Posterous Spec Comparison

Side-by-side evaluation of two specification approaches for the same product — an AI-enhanced email-to-multi-platform publishing tool — and their one-shot Claude Code outputs.

## Spec Differences

### Old Spec (`posterous-specs-old.md`) — 5.5 KB, ~58 lines

A **short, prose-based** product brief. Describes the system in natural-language paragraphs covering overview, tech stack, data models, API endpoints, key features, and user flows. No code samples, no file tree, no SQL, no explicit UI states.

| Dimension | Old Spec |
|---|---|
| Format | Prose paragraphs grouped by concern |
| Length | ~5.5 KB |
| Tech stack | Named loosely (Supabase, OpenAI GPT-4, Resend, Vercel) |
| Data models | Described in English (table name + column summary) |
| API design | Endpoint paths listed with one-line descriptions |
| UI/UX | No page-level detail, no states, no component names |
| User flows | Three high-level narratives (setup, daily publish, analytics) |
| Implementation notes | None |

### New Spec (`posterous-specs-new.md`) — 40.6 KB, ~877 lines

A **detailed, implementation-ready** technical specification. Includes pinned dependency versions, full SQL DDL, request/response schemas per route, a complete file tree with inline comments, page-by-page UI descriptions with named components and state enumerations, and a "Getting Started" guide.

| Dimension | New Spec |
|---|---|
| Format | Numbered sections with tables, code blocks, and structured lists |
| Length | ~40.6 KB (~7.4x longer) |
| Tech stack | Pinned versions in a table (e.g. `next 15.3.2`, `drizzle-orm 0.43.1`) |
| Data models | Full `CREATE TABLE` SQL with constraints, indexes, and foreign keys |
| API design | Per-route auth, request body shape, response shape, and step-by-step behavior |
| UI/UX | Every page described: route, layout, named components, and enumerated states (loading, empty, error, success) |
| User flows | Five detailed step-by-step flows (signup, email-to-publish, web post, OAuth connect, custom domain) |
| Implementation notes | Slug generation algorithm, AI prompt structure, email routing, Twitter thread publishing, LinkedIn API payload, custom domain rewriting, view counting, attachment handling, ZIP export, reserved subdomains |

## Output Differences

### Old Spec Output (`posterous-old/`) — 29 files, ~1,500 LOC

A **UI-only prototype**. All pages render with hardcoded mock data. No database, no auth, no AI integration. API routes exist but return canned responses.

- **Tech stack actually used:** Next.js 16, Supabase client (initialized, never queried), Tailwind CSS, Lucide icons
- **What works:** Landing page, dashboard, posts list, analytics page, settings — all visually complete with mock data
- **What doesn't:** Every API route is a stub. No auth. No data persistence. No AI calls. Forms don't submit. Buttons are decorative.
- **Architecture:** Flat routing (`/dashboard`, `/posts`, `/analytics`, `/settings`), no route groups, no middleware, single `mock-data.ts` drives all pages

### New Spec Output (`posterous-new/`) — 70 files, ~4,950 LOC

A **functional application scaffold** with real integrations wired end-to-end. Most core workflows are implemented. Auth, database, AI, email parsing, file storage, and multi-platform publishing all have working code paths.

- **Tech stack actually used:** Next.js 15, Drizzle ORM + PostgreSQL (Neon), Better Auth, Anthropic Claude SDK, Postmark, Cloudflare R2, Twitter API v2, Tiptap editor, Zod validation
- **What works:** Email inbound parsing + R2 upload, Claude AI content formatting (Twitter threads, LinkedIn posts, SEO descriptions), blog publishing with subdomain routing, RSS feeds, post CRUD with slug collision handling, rich text editor, media uploads, analytics summary, export
- **What doesn't:** OAuth callback routes for Twitter/LinkedIn not implemented. All API routes use a placeholder `getUserId()` instead of extracting the real session. Email verification OTP flow not wired. Custom domain DNS verification is a stub.
- **Architecture:** Route groups `(auth)` / `(app)`, middleware-protected dashboard, separated lib modules (ai, auth, crypto, db, email, publishing, storage), component hierarchy (ui, layout, posts, settings, analytics, email templates)

### Summary Table

| | Old Spec Output | New Spec Output |
|---|---|---|
| Source files | 29 | 70 |
| Lines of code | ~1,500 | ~4,950 |
| Database | None (mock data) | Drizzle schema, 7 tables, indexes |
| Authentication | None | Better Auth (session placeholder) |
| AI integration | None | Claude API with structured prompts |
| Email ingestion | Stub endpoint | Full parse + R2 upload + AI format |
| Publishing | Stub endpoints | Twitter, LinkedIn, Blog with `Promise.allSettled` |
| Rich text editor | None | Tiptap with image upload |
| Blog/RSS | None | Public blog pages + RSS feed |
| File storage | None | R2 upload/delete helpers |
| Encryption | None | AES-256-GCM for OAuth tokens |
| Functional completeness | ~10% | ~65% |

## Recommendation

**The new spec is the better choice for one-shot implementation.**

The old spec's brevity gives the model too much freedom. It names technologies and describes features in prose, but leaves the model to invent the file structure, database schema, API contracts, component boundaries, and UI states. The result is a good-looking but hollow prototype — mock data everywhere, no real integrations, and an architecture that would need to be largely rewritten to become functional.

The new spec constrains the model where it matters. Pinned dependency versions prevent the model from choosing an incompatible or outdated stack. SQL DDL means the generated schema matches the spec exactly rather than being an interpretation. Per-route request/response contracts mean API code has a clear target. Named components with enumerated states mean UI code is structured rather than improvised. The result is 3.3x more code that is meaningfully closer to production — real database queries, real API integrations, real content pipelines — even if some seams (OAuth callbacks, session extraction) still need manual work.

The trade-off is spec authoring cost. The new spec is 7.4x longer and requires the author to make many upfront decisions (which ORM, which auth library, exact table shapes, exact route behaviors). But for a one-shot generation workflow where you cannot iteratively guide the model, that upfront investment pays for itself: the model spends its token budget writing application logic instead of guessing at architecture.
