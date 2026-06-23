# Mail Intendant — System Design Document

**Status:** Draft | **Date:** June 23, 2026 | **Author:** David Makhija

---

## 1. Problem Statement

### What needs to be solved?
Email overload and clutter are persistent productivity bottlenecks. Busy professionals, support agents, and executives spend a significant percentage of their working hours manually reading, prioritizing, categorizing, and drafting replies to emails. Traditional email clients (like Gmail and Microsoft Outlook) provide basic automatic grouping (e.g., updates, promotions, social) but lack deep, context-aware semantic analysis. They face the following issues:
- Cannot use LLM to read and understand the content of emails and create a summary of the email, extract action items, and generate draft replies.
- Cannot label emails based on the content of the email.
- Cannot bulk delete the OTP E-mails after the code expires (after a day or two).
- Cannot bulk delete Promotional, Social, or Updates emails that go stale after a certain while.
- Cannot understand the business value or urgency of a message (e.g., distinguishing a critical client contract update from a routine status report).
- Cannot prioritize or pin important emails to the top of the inbox.
- Cannot manage your calender/to-do tasks for you based on the semantic analysis of your emails (eg. You have a meeting request, we can automatically add it to your calender, or "Remind me to follow up on this email in 2 days").
- Cannot filter out the News you need to be updated on from the rest of the noise (eg. Filter news for specific topics or keywords).

### Why is it important?
By automating email categorization, drafting contextually accurate replies, and extracting clear action items, users can reclaim 20–30% of their inbox management time. In high-stakes business environments, preventing a critical email from getting lost in inbox clutter directly impacts revenue, client satisfaction, and response velocity.

### Who does it impact?
- **Simple Users**: People who just want to be on top of their digest but cannot find the time to read all their emails.
- **Job Seekers**: People who are Actively searching for jobs and each application/Interview/follow-up email needs to be managed. These users need to be on top of their emails as missing a deadline or a follow-up can cost them a job.
- **Individual Professionals:** Executives, consultants, developers, and project managers.
- **Support & Success Teams:** Teams dealing with high-volume client inquiries who need to draft responses quickly.
- **Operations Managers:** Stakeholders responsible for ensuring response SLAs (Service Level Agreements) are met.

### Context, Constraints, and Past Attempts
- **Existing Systems:** Tools like Superhuman focus on keyboard shortcuts and speed but lack built-in autonomous AI workflows. Simple AI extensions (like browser extensions) require manual invocation per email and do not work in the background.
- **Constraints:**
  - **API Rate Limits:** Both Google (Gmail API) and Microsoft (Graph API) enforce strict rate limits and quotas. A naive polling mechanism will quickly exhaust these limits.
  - **Latency:** Large Language Models (LLMs) take several seconds to generate structured metadata and draft replies. Running these calls synchronously during web requests leads to timeouts and a degraded user experience.
  - **Privacy & Security:** Email bodies contain sensitive personal and financial information. The system must adhere to strict security practices (OAuth credential storage, data retention, encryption).

---

## 2. Proposed Solution

### Architectural Overview
We propose an **Event-Driven Monorepo Architecture** utilizing Next.js for the user-facing web app and API, and a dedicated worker service powered by **BullMQ** (via Redis) to handle the async processing of incoming emails, database synchronization, and LLM orchestration.

```mermaid
graph TD
    %% Clients & Entrances
    User[User / Client Browser] <-->|HTTPS / NextAuth| Web[Next.js App Router Server]
    
    %% Webhook Entrances
    GmailWebhook[Gmail Pub/Sub Webhook] -->|POST /api/webhooks/gmail| Web
    OutlookWebhook[Outlook Webhook] -->|POST /api/webhooks/outlook| Web
    
    %% Queue & Redis
    Web -->|Enqueue Sync/Process Job| Redis[(Redis / BullMQ)]
    
    %% Workers
    Worker[TypeScript Background Worker] <-->|Fetch/Poll Jobs| Redis
    
    %% External APIs
    Worker <-->|OAuth / Fetch Mail / Drafts| GmailAPI[Gmail / Outlook APIs]
    Worker <-->|Analyze / Draft Generation| OpenAI[OpenAI API]
    
    %% Database
    Worker -->|Write Mail Metadata, Labels & Drafts| DB[(PostgreSQL)]
    Web <-->|Read Sync Status, Emails & Drafts| DB
```

### Core Components

1. **Web App (`apps/web`):**
   - **Framework:** Next.js (App Router).
   - **Authentication:** NextAuth.js integrating Google OAuth and Azure AD (Outlook) OAuth.
   - **State & Database ORM:** Prisma or Drizzle ORM connecting to PostgreSQL.
   - **UI:** Premium dashboard with Tailwind CSS or Vanilla CSS, showing inbox statistics, AI-suggested categories, action items, and inline editable draft replies.

2. **Shared Package (`packages/shared`):**
   - Contains database schemas, TypeScript interfaces (e.g., `User`, `Email`, `EmailAccount`), API client wrappers (Google/Microsoft), and common utilities to be reused between the web application and background workers.

3. **Background Worker Service (Queue / Workers):**
   - Built using **BullMQ** running on **Redis** (with `serverless-redis-http` support for local Upstash emulation).
   - **Sync Worker:** Handles initial account synchronizations (last 30 days) and periodic deep-sync checks.
   - **Processor Worker:** Processes incoming messages, extracts text, calls OpenAI for metadata/replies, and creates drafts on the email providers.

### Data Flow for Real-Time Email Processing
1. **Event Trigger:** An email is received by the mail provider (Gmail/Outlook).
2. **Push Notification:** Gmail Pub/Sub triggers a POST request to `@mail-intendant/web` webhook endpoint (`/api/webhooks/gmail`).
3. **Queue Enqueuing:** The webhook validates the token, extracts the message ID, and enqueues a `process-email` job in Redis with BullMQ. The webhook returns `200 OK` immediately.
4. **Worker Processing:**
   - The Worker picks up the job.
   - It fetches the full email body and thread context from the provider API using stored OAuth tokens.
   - It parses the email content into clean text.
5. **AI Synthesis:**
   - The Worker calls OpenAI using Structured Outputs (JSON Schema) to analyze the email.
   - OpenAI returns:
     - **Priority:** `high`, `medium`, or `low`.
     - **Category/Labels:** E.g., `Billing`, `Scheduling`, `Support`, `Personal`.
     - **Summary:** A concise 1-sentence summary of the email.
     - **Action Items:** A bulleted list of immediate tasks.
     - **Draft Reply:** A fully drafted, professional reply contextually matched to the email.
6. **DB & Provider Updates:**
   - The worker saves the metadata, summary, action items, and draft to PostgreSQL.
   - Optionally, the worker creates a "Draft" entity directly in the user's Gmail/Outlook account using the provider's API.
7. **Client Notification:** If the user is active, they receive a real-time UI refresh (via Server-Sent Events or WebSockets).

### Trade-offs and Alternatives Considered
- **Vercel Serverless Functions vs. Persistent Workers:**
  - *Alternative:* Run all LLM processing inside Next.js Serverless Routes.
  - *Trade-off:* OpenAI generation and provider syncing can take up to 10–20 seconds. Serverless functions on Vercel have a maximum execution time limit (typically 10-15s on free tiers, 60s on Pro) and are billed by execution duration. Heavy usage would lead to timeouts and high cloud bills.
  - *Decision:* We opted for a worker model using **BullMQ + Redis**. This guarantees reliable execution, retry logic on failure, rate limiting, and decouples web server performance from long-running background tasks.
- **Relational PostgreSQL vs. Vector Database (for RAG):**
  - *Alternative:* Storing all emails in a Vector Database for semantic search and retrieval-augmented drafts.
  - *Trade-off:* High setup complexity and operational costs for an initial prototype.
  - *Decision:* PostgreSQL will serve as our primary database. We can query email threads relationally for immediate context. We will keep vector search (e.g., pgvector) as a future enhancement for personal knowledge base integration.

---

## 3. Goals and Non-Goals

### Goals (In Scope)
- **Multi-Provider OAuth:** Support secure login and mailbox access for Gmail (Google OAuth) and Outlook (Microsoft Entra).
- **Background Auto-Syncing:** Process incoming emails in near real-time using webhooks/PubSub.
- **AI Classification & Synthesis:** Extract summary, priority, categories, and actionable tasks using OpenAI.
- **Draft Replies Generation:** Generate high-quality email draft responses and sync them back to Gmail/Outlook as native drafts.
- **Premium User Dashboard:** A responsive Next.js workspace to review categorized emails, edit/approve draft replies, and track action items.

### Non-Goals (Out of Scope for Phase 1)
- **SMTP Mail Server:** We will not run a custom mail transfer agent. We interact solely with official Google and Microsoft REST APIs.
- **Automated Sending:** The application will **never** automatically send emails to third parties without explicit user approval in the interface.
- **Mobile Applications:** Desktop-first web design. Native iOS/Android clients are excluded from initial scopes.
- **Full Calendar Automation:** AI will suggest schedule-related reply drafts, but automatic booking of calendar invites on Google/Outlook Calendar is deferred.

---

## 4. Risks and Edge Cases

| Risk | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **OAuth Token Expiration** | Users lose real-time syncing capabilities. | NextAuth will manage token rotation. The background worker will check token lifetime and call the refresh API before performing any provider request. If a refresh token is revoked, the system will flag the account and notify the user via email/UI to reconnect. |
| **Provider API Rate Limits** | Syncing freezes under heavy load. | BullMQ queue configurations will implement concurrency limits and rate-limiting rules. Workers will execute requests using a sliding-window rate limiter in Redis. We will utilize exponential backoff for failed sync requests. |
| **LLM Latency & Cost** | Slower responsiveness; high API bills. | Use cheaper models (e.g., `gpt-4o-mini`) for initial categorization and summaries, reserving higher-tier models for draft generation. Implement text truncation and cache summaries of identical/repeated threads. |
| **Data Privacy & Leakage** | Leak of highly sensitive user emails. | Stored OAuth credentials (refresh tokens) must be encrypted at rest in PostgreSQL (using `AES-256-GCM`). Avoid storing the full body of emails in the DB long-term; store snippets/metadata, and pull the full content on-demand from the provider's API. |
| **LLM Hallucinations** | Confidently generated incorrect information. | Drafts are clearly marked as "AI Drafts" in the UI. No email is sent without human review. The UI will have quick-editing text areas. |

---

## 5. Impact Analysis

### Dependencies on External Systems
- **Google Cloud Platform (GCP):** Google OAuth credentials, Google Pub/Sub topic subscription for Gmail push updates.
- **Microsoft Entra ID:** Microsoft Graph API access credentials, Webhook subscriptions.
- **OpenAI / LLM API:** Structured JSON outputs, chat completions.
- **Database Providers:** PostgreSQL (Supabase, Neon, or self-hosted RDS) and Redis (Upstash or Redis Cloud).

### User Experience Impact
Users will see a radical speedup in their email processing. Instead of looking at a raw list of chronological threads, they will see a prioritized workspace with pre-populated drafts ready to be modified and sent with a single click.

### Operational Considerations
- **Monitoring & Logging:** Use structured logging (e.g., Pino/Winston) across the Next.js server and workers. Integrate Sentry for error tracking.
- **Queue Diagnostics:** Implement Bull-Board (a UI console for BullMQ) to monitor active, delayed, and failed jobs.
- **Deployment Strategy:** Next.js can be deployed on Vercel or Render. The background worker service will run as a persistent containerized process (Docker) on Render, AWS ECS, or similar platforms. Postgres and Redis will be provisioned using serverless cloud providers for auto-scaling.

---

## 6. Open Questions & Next Steps

### Open Questions
1. **Local LLM Support:** Should we offer configuration for local models (e.g., Ollama, Llama 3) for enterprise users with strict security/confidentiality mandates?
2. **Deep History Syncing:** What is the limit of historical emails we should sync during onboarding? (e.g., 30 days, 90 days, or only unread emails?)
3. **Database Schema Choice:** Should we implement Prisma or Drizzle ORM? Drizzle offers faster cold-starts and better TypeScript inference, while Prisma is highly mature.

### Planned Next Steps / Milestones
- [ ] **Milestone 1:** Initialize Database Schema and setup Prisma/Drizzle config in `@mail-intendant/shared`.
- [ ] **Milestone 2:** Implement Google OAuth & NextAuth session setup in `apps/web`.
- [ ] **Milestone 3:** Create Gmail Webhook endpoint & configure GCP Pub/Sub listener.
- [ ] **Milestone 4:** Setup BullMQ processing queues and local Docker Redis integration.
- [ ] **Milestone 5:** Build OpenAI analysis pipeline with JSON structured outputs.
- [ ] **Milestone 6:** Develop modern interactive dashboard UI in Next.js (displaying inbox summary, priority categorization, action items, and draft approval flows).
