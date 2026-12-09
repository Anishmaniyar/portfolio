import type { TechId } from "./projects";

/*
 * Centralized case-study content for /work/[slug] pages.
 *
 * Every claim below is grounded in a public source:
 * - Zolt: README (V0 scope, schema, scheduler, worker, decisions).
 * - Ascend: README (two-app layout, domain model, auth, observability,
 *   limitations).
 * - Cruor: README (status table, transactional donation workflow,
 *   unit-level inventory, request/response model, limitations).
 * - Snap: docs/PROJECT.md, docs/API.md, docs/FRONTEND.md, package.json.
 * - Ley: README + docs/v0.1/architecture.md + docs/v0.2/architecture.md.
 * - Curb: README + docs/v1/overview.md + docs/v1/decisions.md + source
 *   tree. The docs describe a V1 target; the current app mounts only
 *   GET /health, so the case study separates implemented algorithms
 *   from the intended enforcement path.
 * - CacheFlow: no public repository or design document exists, so the
 *   entry is intentionally marked `unavailable` instead of inventing
 *   architecture or metrics.
 *
 * Kernel of truth: if a feature is described as not implemented in a
 * source, it belongs under limitations, not highlights.
 */

export type CaseStudySlug =
  | "zolt"
  | "ascend"
  | "cruor"
  | "snap"
  | "ley"
  | "curb"
  | "cacheflow";

export interface ArchitectureImage {
  src: string;
  alt: string;
  caption: string;
  /** Intrinsic pixel size, so next/image reserves the right box. */
  width: number;
  height: number;
}

export interface SnapshotFact {
  label: string;
  value: string;
  note?: string;
}

export interface ArchitectureComponent {
  name: string;
  role: string;
}

export interface CaseStudyArchitecture {
  intro: string[];
  components?: ArchitectureComponent[];
  images?: ArchitectureImage[];
}

export interface CaseStudyStage {
  title: string;
  /** What happens in this stage. */
  what: string;
  /** What data moves, and between which components. */
  data: string;
  /** Why the stage is designed this way. */
  why: string;
  /** What the implementation does when this stage fails. */
  failure: string;
}

export interface EngineeringHighlight {
  title: string;
  problem: string;
  implementation: string;
  benefit: string;
}

export interface DesignDecision {
  title: string;
  context: string;
  alternatives: string;
  decision: string;
  reasoning: string;
  tradeoffs: string;
  outcome: string;
}

export interface CaseStudy {
  slug: CaseStudySlug;
  index: string;
  name: string;
  /** Short metadata line; also used for SEO descriptions. */
  tagline: string;
  /** 2-3 sentence editorial introduction shown in the hero. */
  summary: string;
  snapshot: SnapshotFact[];
  architecture: CaseStudyArchitecture;
  /** Unified problem + approach prose, in order. */
  problemApproach: string[];
  howItWorks: CaseStudyStage[];
  highlights: EngineeringHighlight[];
  decisions: DesignDecision[];
  limitations: string[];
  tech: TechId[];
  repo?: string;
  live?: string;
  /** Set when no public source exists to ground a detailed case study. */
  unavailable?: {
    title: string;
    body: string;
  };
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "zolt",
    index: "01",
    name: "Zolt",
    tagline: "Durable job scheduling on PostgreSQL, executed through BullMQ.",
    summary:
      "Zolt is a backend job scheduler that records every job in PostgreSQL before any queue sees it. A polling scheduler claims due work and hands it to BullMQ, where a worker pool runs a closed set of handlers and records each attempt as its own execution. V0 is a complete single-scheduler slice; distribution, retries, and recovery are explicitly V1 work.",
    snapshot: [
      {
        label: "Maturity",
        value: "V0 · single scheduler",
        note: "Functional end-to-end; not distributed or crash-recoverable.",
      },
      {
        label: "Source of truth",
        value: "PostgreSQL",
        note: "Jobs live in Postgres; Redis carries delivery only.",
      },
      {
        label: "Claim model",
        value: "15s poll · batch 100",
        note: "Due jobs move SCHEDULED → QUEUED before enqueue.",
      },
      {
        label: "Execution",
        value: "Worker concurrency 5",
        note: "Closed handler registry; first execution per job in V0.",
      },
    ],
    architecture: {
      intro: [
        "Zolt separates durable job state from execution. The Express API writes jobs to PostgreSQL; a single polling scheduler claims due rows and bulk-enqueues them into BullMQ; a worker pool fetches the job, creates an execution record, runs the registered handler, and writes the outcome back to PostgreSQL.",
        "The queue is a hand-off mechanism, not the system of record. That boundary is what keeps the database authoritative even while work is in flight.",
      ],
      components: [
        { name: "Express API", role: "Zod-validated job create, list, and cancel" },
        { name: "PostgreSQL", role: "jobs + executions tables; source of truth" },
        { name: "Scheduler", role: "15-second poll; claims up to 100 due jobs" },
        { name: "BullMQ + Redis", role: "Delivery queue only; not job state" },
        { name: "Worker", role: "Concurrency 5; runs the registered handler" },
        { name: "Handler registry", role: "Closed set; SEND_EMAIL in V0" },
      ],
      images: [
        {
          src: "/architecture/zolt-architecture.webp",
          alt: "Zolt distributed job scheduler architecture diagram",
          caption: "Zolt — distributed job scheduler architecture",
          width: 1536,
          height: 1024,
        },
      ],
    },
    problemApproach: [
      "Background work is easy to lose track of. A queue is not a durable store of record, so a crash between the database write and the queue hand-off can drop a job. When retries overwrite the same job row, the history of what actually ran disappears with them.",
      "Zolt keeps PostgreSQL authoritative at every stage. A job is durably recorded before it can be queued, the scheduler marks a job as claimed in Postgres before enqueueing it, and every attempt gets its own execution row. The trade-off is a polling scheduler and two stores to operate, but the database always reflects reality.",
      "V0 deliberately stops at a single scheduler instance and a small worker pool. Concurrent-safe claiming with SKIP LOCKED, retry/backoff across executions, leases, crash recovery, and multi-instance operation are V1 concerns, not partially built features.",
    ],
    howItWorks: [
      {
        title: "Create a job",
        what: "A client POSTs a job to /api/v1/jobs. Zod validates the body; the controller writes a row with type, status, run_at, and payload.",
        data: "HTTP JSON → Zod → jobs row in PostgreSQL. The response returns the persisted job.",
        why: "Durable state exists before any queue can see the work.",
        failure:
          "Malformed payloads are rejected at the boundary; database and application errors flow through AppError middleware. No queue is involved yet.",
      },
      {
        title: "Claim due work",
        what: "Every 15 seconds the scheduler queries status = SCHEDULED and run_at <= now(), processes up to 100 jobs, flips each to QUEUED, then bulk-enqueues them.",
        data: "PostgreSQL (status, run_at) index → scheduler → BullMQ/Redis.",
        why: "The claim is recorded in Postgres before delivery, so the database reflects what is in flight; the composite index matches the recurring query.",
        failure:
          "V0 has one scheduler and no row-level locking or reconciliation. A crash mid-claim can leave jobs stranded; SKIP LOCKED and recovery are V1.",
      },
      {
        title: "Execute",
        what: "A BullMQ worker with concurrency 5 fetches the job row, creates an execution record, runs the handler registered for the job type, then marks the execution and job COMPLETED or FAILED.",
        data: "Redis → worker → PostgreSQL executions + jobs; handler registry (SEND_EMAIL in V0).",
        why: "Jobs and executions are separate, so a job keeps a stable identity while each attempt is individually recorded; only pre-registered handlers can run.",
        failure:
          "Handler errors are recorded on the execution. V0 writes the first execution only; retry policy enforcement and multi-attempt workflows are V1.",
      },
      {
        title: "Read and cancel",
        what: "GET endpoints read jobs with pagination, status filtering, and allowlisted sorting. PATCH /:id/cancel moves a SCHEDULED job to CANCELLED.",
        data: "API → PostgreSQL reads and updates.",
        why: "Cancellation is a narrow state transition, not a queue operation.",
        failure:
          "Unknown jobs and invalid transitions surface as API errors; a QUEUED job is no longer cancellable through this path.",
      },
    ],
    highlights: [
      {
        title: "Jobs are not executions",
        problem:
          "Retries against a single job row overwrite the record of what ran.",
        implementation:
          "Separate jobs and executions tables; each execution stores attempt, status, timestamps, and error.",
        benefit:
          "A stable job identity with per-attempt history. V0 records the first execution; the model is ready for multiple attempts.",
      },
      {
        title: "Claim before queue",
        problem:
          "A queue is not durable, so enqueueing before recording the claim can lose work.",
        implementation:
          "The scheduler flips SCHEDULED → QUEUED in PostgreSQL, served by a (status, run_at) index, then bulk-enqueues into BullMQ.",
        benefit:
          "The database reflects what is in flight. Claiming is single-instance in V0; SKIP LOCKED and reconciliation are V1.",
      },
      {
        title: "Closed handler set, validated boundary",
        problem:
          "Arbitrary job execution and malformed writes are unsafe.",
        implementation:
          "Only pre-registered handlers run (SEND_EMAIL in V0); every write endpoint is Zod-validated behind AppError middleware.",
        benefit:
          "Explicit executable operations and malformed payloads stopped before business logic. New job types require a registered handler.",
      },
    ],
    decisions: [
      {
        title: "PostgreSQL as the store of record",
        context:
          "The system needs durable job state while work is handed to a queue.",
        alternatives:
          "Treat BullMQ/Redis as the queue and the record; or keep all state in PostgreSQL and skip the queue.",
        decision: "Persist jobs in PostgreSQL and use BullMQ only for delivery.",
        reasoning:
          "Queues are not durable stores of record, and a database-first claim keeps state authoritative.",
        tradeoffs:
          "Two stores to operate, plus a polling scheduler instead of queue-native scheduling.",
        outcome:
          "V0 is end-to-end and the database is authoritative at every stage.",
      },
      {
        title: "Separate jobs and executions",
        context: "A job can be attempted more than once.",
        alternatives:
          "Store attempt data on the job row and overwrite it on retry.",
        decision: "Keep jobs and executions as separate tables.",
        reasoning:
          "Job identity stays stable while each attempt is individually recorded.",
        tradeoffs:
          "More joins and a second table to maintain; V0 only writes the first execution.",
        outcome:
          "Attempt history has a home and can support retries in V1.",
      },
      {
        title: "Claim before enqueue",
        context:
          "A crash between the database and the queue must not hide work.",
        alternatives:
          "Enqueue first, then mark the job; or rely on queue events to update the database.",
        decision:
          "Transition SCHEDULED → QUEUED in PostgreSQL first, then enqueue.",
        reasoning:
          "The database should reflect what is in flight before delivery starts.",
        tradeoffs:
          "Single-instance claiming without SKIP LOCKED; a mid-claim crash can strand jobs until V1 recovery.",
        outcome:
          "Clear state ownership in V0 and an explicit hardening path.",
      },
      {
        title: "Closed handler registry",
        context: "Job payloads must not become arbitrary code execution.",
        alternatives:
          "Evaluate submitted code or load remote plugins at runtime.",
        decision:
          "Dispatch only to pre-registered handlers keyed by job type.",
        reasoning: "A closed set keeps the executable surface explicit.",
        tradeoffs: "Every new job type requires a code change and registration.",
        outcome: "SEND_EMAIL is the only V0 handler; the boundary is enforced.",
      },
    ],
    limitations: [
      "Retries across executions and backoff workflow (V1)",
      "Concurrent-safe claiming (FOR UPDATE SKIP LOCKED) and scheduler reconciliation (V1)",
      "Execution leases, crash recovery, and multi-instance operation (V1)",
      "Recurring jobs, priority, global concurrency limits, and graceful shutdown (V1)",
      "Observability, metrics, and load testing (V1)",
    ],
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "redis",
      "bullmq",
      "zod",
      "docker",
    ],
    repo: "https://github.com/Anishmaniyar/Zolt",
  },
  {
    slug: "ascend",
    index: "02",
    name: "Ascend",
    tagline:
      "Backend-first aptitude practice: topics, sessions, attempts, derived performance.",
    summary:
      "Ascend models the practice workflow a candidate actually goes through — browse topics, attempt questions in a session, then review performance — as a relational domain behind a layered REST API. The frontend is a Next.js client, but the project's center of gravity is the backend: validation, ownership, multi-step writes, RBAC, and derived performance. Performance is computed from attempts on read, so it cannot drift from the underlying data.",
    snapshot: [
      {
        label: "Shape",
        value: "Two-app repository",
        note: "apps/api (Express 5 + Prisma) and apps/web (Next.js).",
      },
      {
        label: "Domain",
        value: "Practice workflow",
        note: "Topic → Subtopic → Question → Session → Attempt.",
      },
      {
        label: "Auth",
        value: "Google OAuth + JWT",
        note: "Access token in memory; refresh token in an httpOnly cookie.",
      },
      {
        label: "Performance",
        value: "Derived on read",
        note: "No summary table; accuracy is computed from attempts.",
      },
    ],
    architecture: {
      intro: [
        "Requests move one way down the layers: routes parse, controllers delegate, services own validation and orchestration, and repositories are the only Prisma callers. PostgreSQL sits behind Prisma as the relational domain.",
        "The domain is intentionally connected: a practice session records attempts, an attempt points at a question, and a question belongs to a subtopic and topic. Performance views walk that chain instead of reading a denormalized summary.",
      ],
      components: [
        { name: "Next.js web", role: "Practice, profile, and review interfaces" },
        { name: "Routes", role: "HTTP surface under /api/v1" },
        { name: "Middleware", role: "authenticate → requirePermission → validate" },
        { name: "Controllers", role: "Request parsing and delegation only" },
        { name: "Services", role: "Business logic, ownership, transactions" },
        { name: "Repositories", role: "The only Prisma callers" },
        { name: "PostgreSQL + Prisma", role: "Relational domain and derived reads" },
      ],
      images: [
        {
          src: "/architecture/ascend-architecture.webp",
          alt: "Ascend aptitude platform architecture diagram",
          caption: "Ascend — aptitude platform architecture",
          width: 1518,
          height: 1036,
        },
      ],
    },
    problemApproach: [
      "Aptitude platforms often stop at displaying questions. The harder part is the workflow around them: a practice session, attempts tied to real questions, and a performance picture that stays consistent with what the candidate actually answered. Admin content such as company sheets also needs to be created without leaving half-written mappings.",
      "Ascend treats the workflow as the domain. Topics, subtopics, questions, sessions, and attempts are relational entities; every write route runs authentication, permission checks, optional ownership checks, and Zod validation before it reaches a controller. Sheet creation commits the sheet and its question mappings in one transaction.",
      "Performance is deliberately derived. Accuracy, per-topic skill levels, heatmaps, streaks, history, and leaderboard scores are computed from attempts and sessions on read rather than stored in a summary table. That removes drift at the cost of read-time aggregation.",
    ],
    howItWorks: [
      {
        title: "Authenticate",
        what: "Google OAuth redirects to the API, which creates or loads the user and profile, opens an AuthSession, sets an httpOnly refresh cookie, and redirects to the web app.",
        data: "Google → API callback → User/Profile/AuthSession rows → httpOnly cookie.",
        why: "Google is the only sign-in method; the refresh token stays out of JavaScript.",
        failure:
          "Missing or expired access tokens return 401. Logout revokes the session and clears the cookie; refresh-token rotation has no reuse detection yet.",
      },
      {
        title: "Mint an access token",
        what: "The web app calls POST /auth/refresh with the cookie, receives a short-lived access token, keeps it in memory, and sends it as Authorization: Bearer.",
        data: "httpOnly cookie → API → in-memory access token.",
        why: "Short-lived access tokens limit exposure; the refresh token is not readable by scripts.",
        failure:
          "An invalid or expired refresh token fails the refresh. Session revocation is limited to logout.",
      },
      {
        title: "Browse content",
        what: "GET routes for topics, subtopics, questions, and company sheets run through the layered API and read from PostgreSQL.",
        data: "API → service → repository → Prisma → PostgreSQL.",
        why: "Content is relational and reused across sessions and sheets.",
        failure:
          "Zod validates params; unknown IDs return not-found errors. Several list endpoints are still unpaginated (documented limitation).",
      },
      {
        title: "Practice",
        what: "POST /practice-session creates a session; POST /:id/attempts records answers; PATCH /:id/complete closes it; GET /:id/results returns derived results.",
        data: "API → service (ownership + validation) → Attempt/PracticeSession rows.",
        why: "The attempt is the source of truth for performance.",
        failure:
          "Ownership checks prevent cross-user access; invalid state transitions are rejected in services.",
      },
      {
        title: "Derive performance",
        what: "Profile stats, skills, heatmap, history, recommendations, and leaderboard read Attempt → Question → Subtopic → Topic and aggregate at request time.",
        data: "PostgreSQL reads → application-side aggregation → response.",
        why: "No summary table means performance cannot drift from attempts.",
        failure:
          "Aggregation is unoptimized for large volumes; leaderboard ranking runs in application code and some lists are unpaginated.",
      },
      {
        title: "Observe",
        what: "Every request gets an X-Request-ID; pino logs method, normalized route, status, and duration with secrets redacted; Prometheus metrics expose request counts and latency.",
        data: "Request → request logger → pino; /metrics → Prometheus.",
        why: "Operational visibility is part of the backend, not an afterthought.",
        failure:
          "Metrics can be protected with METRICS_TOKEN; no CI pipeline exists yet.",
      },
    ],
    highlights: [
      {
        title: "One job per layer",
        problem:
          "Fat controllers make validation, ownership, and multi-step writes hard to reason about.",
        implementation:
          "Routes parse, controllers delegate, services own logic and transactions, repositories are the only Prisma callers.",
        benefit:
          "Multi-step operations have exactly one home and can be tested at the service boundary.",
      },
      {
        title: "Derived performance",
        problem:
          "A stored summary can drift from the attempts it summarizes.",
        implementation:
          "Compute accuracy, skills, heatmaps, streaks, and history from Attempt/PracticeSession on read.",
        benefit:
          "The performance view always matches the attempts; the documented trade-off is read-time aggregation.",
      },
      {
        title: "Atomic sheet creation",
        problem: "A sheet and its question mappings can be half-written.",
        implementation:
          "Create the sheet and its SheetQuestion mappings in one Prisma transaction; the mapping table lets one question serve many sheets.",
        benefit:
          "Content is never partially persisted, and questions are reusable.",
      },
      {
        title: "Request correlation and metrics",
        problem:
          "A multi-layer API is hard to debug without request identity.",
        implementation:
          "X-Request-ID on every request, structured pino logs with redaction, and Prometheus counters/histograms.",
        benefit:
          "A request can be traced across logs, and its latency is visible in metrics.",
      },
    ],
    decisions: [
      {
        title: "Layered architecture",
        context:
          "The API has authentication, permissions, validation, ownership, and multi-step writes to coordinate.",
        alternatives:
          "Fat controllers, or route handlers that talk directly to Prisma.",
        decision: "Routes → controllers → services → repositories.",
        reasoning:
          "Separates HTTP concerns, business logic, and data access.",
        tradeoffs: "More files and boilerplate per feature.",
        outcome:
          "Multi-step writes, validation, and ownership have consistent homes.",
      },
      {
        title: "Derived performance",
        context:
          "Performance can be stored as a summary or computed from attempts.",
        alternatives:
          "Maintain summary tables updated on every attempt.",
        decision: "Compute performance on read.",
        reasoning:
          "Consistency with attempts is more important than read cost at this stage.",
        tradeoffs: "Aggregation is unoptimized for large volumes.",
        outcome:
          "Profile and leaderboard views cannot drift from recorded attempts.",
      },
      {
        title: "Google-only auth with split tokens",
        context:
          "The platform needs identity without building a password system.",
        alternatives:
          "Email/password auth; a long-lived access token in localStorage.",
        decision:
          "Google OAuth; short access token in memory; refresh token in an httpOnly cookie.",
        reasoning: "Reduces token exposure and keeps sign-in simple.",
        tradeoffs:
          "Depends on Google; no refresh-token rotation or reuse detection yet.",
        outcome:
          "Implemented OAuth flow with session records and logout revocation.",
      },
      {
        title: "Atomic sheet creation",
        context:
          "Admin content combines a sheet with many question mappings.",
        alternatives:
          "Insert the sheet, then insert mappings one by one.",
        decision: "One transaction for the sheet and its mappings.",
        reasoning: "Partial admin writes are not acceptable.",
        tradeoffs: "Transaction scope grows with sheet size.",
        outcome: "Sheets and mappings are always consistent.",
      },
    ],
    limitations: [
      "No automated test coverage yet (README status)",
      "No caching or rate limiting",
      "Several list endpoints are unpaginated; leaderboard ranking runs in application code",
      "Performance aggregation is computed on read and unoptimized for large volumes",
      "Refresh-token rotation has no reuse detection; JWT verification does not pin algorithm/issuer",
      "No CI pipeline; Google OAuth is the only sign-in and comment/reply/like writes are model-only",
    ],
    tech: [
      "javascript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "react",
      "nextjs",
      "zod",
      "docker",
    ],
    repo: "https://github.com/Anishmaniyar/Ascend",
    live: "https://ascend-aptitude.vercel.app",
  },
  {
    slug: "cruor",
    index: "03",
    name: "Cruor",
    tagline:
      "Blood-donation lifecycle in one relational system: donor → donation → unit → transfer.",
    summary:
      "Cruor models the full blood-donation lifecycle as one relational system: donors book appointments or join campaigns, hospitals record donations, each donation produces a blood unit, and hospitals can request units from one another. The backend is a modular monolith on PostgreSQL and Prisma, with a Next.js client for donors and hospitals. The core engineering work is in the domain model, transactional writes, and a request/offer model that lets several hospitals respond to one request.",
    snapshot: [
      {
        label: "Maturity",
        value: "V1 modular monolith",
        note: "Functional domain workflows; not production-hardened or distributed.",
      },
      {
        label: "Lifecycle",
        value: "Donor → unit → transfer",
        note: "Appointment or campaign → donation → BloodUnit → request.",
      },
      {
        label: "Data",
        value: "PostgreSQL + Prisma",
        note: "Relational schema with explicit domain entities.",
      },
      {
        label: "Consistency",
        value: "Transactional donation",
        note: "Donation, unit, and source-state update commit together.",
      },
    ],
    architecture: {
      intro: [
        "Cruor is a modular monolith. Authentication, appointments, campaigns, donations, blood units, and blood requests are separate domain modules in one deployable service, sharing one PostgreSQL database through Prisma.",
        "A request enters through a route, is handled by a controller, and business logic lives in a service layer. Workflows that touch more than one table wrap their writes in a database transaction.",
      ],
      components: [
        { name: "Next.js web", role: "Donor and hospital interfaces" },
        { name: "Routes + controllers", role: "Auth and donor/hospital ownership" },
        { name: "Services", role: "Appointment and donation state machines; transactions" },
        { name: "Prisma", role: "Type-safe data access" },
        { name: "PostgreSQL", role: "Users, hospitals, donations, units, requests" },
      ],
      images: [
        {
          src: "/architecture/cruor-donor-flow.webp",
          alt: "Cruor donor user flow diagram",
          caption: "Cruor — donor user flow",
          width: 1536,
          height: 1024,
        },
        {
          src: "/architecture/cruor-hospital-flow.webp",
          alt: "Cruor hospital user flow diagram",
          caption: "Cruor — hospital user flow",
          width: 1536,
          height: 1024,
        },
      ],
    },
    problemApproach: [
      "Blood-donation workflows fragment naturally. Donor scheduling, campaign management, donation records, unit-level inventory, and cross-hospital requests are related, but they are easy to build as disconnected processes. Partial writes can leave a donation without its unit, and a single status field cannot represent several hospitals responding to one request.",
      "Cruor puts the lifecycle in one relational model. A campaign registration is its own entity so a donation can reference the specific donor-campaign relationship; a donation and its blood unit are separate tables so inventory can have its own lifecycle; and each hospital's response to a blood request is its own row so multiple offers can coexist.",
      "The donation write is the consistency boundary: the donation record, its blood unit, and the source appointment or registration update commit in one transaction. Inter-hospital allocation is a state transition on the request, with stronger concurrency guarantees explicitly left for future hardening.",
    ],
    howItWorks: [
      {
        title: "Authenticate an actor",
        what: "Donors and hospitals register and log in through separate routes. Login issues an access token and a refresh token as HTTP-only cookies; authenticated requests are identified from them.",
        data: "Credentials → PostgreSQL → access/refresh cookies.",
        why: "Donors and hospitals have different capabilities and workflows.",
        failure:
          "Invalid credentials fail login. Password change/reset flows exist; rate limiting and MFA are not implemented.",
      },
      {
        title: "Book or join",
        what: "A donor books an appointment with a hospital or registers for a campaign. The hospital can confirm, mark a no-show, or record the donation.",
        data: "Appointment or CampaignRegistration rows linked to User and Hospital.",
        why: "A campaign registration identifies the donor's specific participation, not just the campaign.",
        failure:
          "An appointment can be cancelled while BOOKED or CONFIRMED; invalid transitions are rejected.",
      },
      {
        title: "Record a donation",
        what: "A donation is created from an appointment ID or a campaign registration ID. The service writes the Donation, creates the BloodUnit, and updates the source state in one transaction.",
        data: "Transaction across Donation + BloodUnit + Appointment/CampaignRegistration.",
        why: "The workflow cannot persist a donation without its unit, or a unit without a donation.",
        failure:
          "Any failure rolls the whole transaction back. Recording the donation is what completes the appointment; there is no separate complete step.",
      },
      {
        title: "Derive inventory",
        what: "Each BloodUnit tracks hospital, source donation, blood group, collection/expiration dates, volume, storage location, and status. The inventory view filters and groups units for a hospital.",
        data: "BloodUnit rows → derived inventory query.",
        why: "Inventory has its own lifecycle and every unit traces back to a donation.",
        failure:
          "Automatic expiry processing and background jobs are not implemented; they remain on the roadmap.",
      },
      {
        title: "Request blood across hospitals",
        what: "A hospital creates a general BloodRequest for a blood group and quantity. Other hospitals respond with their own BloodRequestResponse (ACCEPT as an offer, or REJECT). The requester selects one accepted offer, then allocation/transfer proceeds.",
        data: "BloodRequest + BloodRequestResponse rows; request state transition on selection.",
        why: "Multiple hospitals can respond independently, which a one-to-one request/status model cannot represent.",
        failure:
          "V1 handles the basic accept/select/transfer path; row-level locking, optimistic checks, and reservation at accept-time are future hardening.",
      },
      {
        title: "Serve the client",
        what: "The Next.js client talks to the versioned REST API for donor and hospital views.",
        data: "Web client → /api/v1 → modules → Prisma → PostgreSQL.",
        why: "A single API boundary keeps the web client thin.",
        failure:
          "Caching, workers, notifications, and observability are not in place.",
      },
    ],
    highlights: [
      {
        title: "Transactional donations",
        problem:
          "A donation, its blood unit, and the source-state update are separate writes that can partially fail.",
        implementation:
          "Wrap all three in one database transaction in the service layer.",
        benefit:
          "No donation without a unit and no unit without a donation; the lifecycle stays consistent.",
      },
      {
        title: "Units, not counters",
        problem:
          "A stored inventory count loses traceability and cannot model per-unit expiry or status.",
        implementation:
          "Persist each physical unit as a BloodUnit row linked to its source donation; derive inventory by filtering and grouping.",
        benefit:
          "Every unit is traceable and can transition independently.",
      },
      {
        title: "Independent offers",
        problem:
          "Several hospitals can accept the same request, which a single status field cannot represent.",
        implementation:
          "Store one BloodRequestResponse per hospital; an ACCEPT is an offer, and selection is a state transition on the request.",
        benefit:
          "The schema models the real conflict instead of hiding it in application code.",
      },
      {
        title: "Role-specific auth",
        problem:
          "Donors and hospitals have different resource ownership rules.",
        implementation:
          "Separate donor and hospital auth routes, HTTP-only tokens, and ownership checks in services.",
        benefit: "Each actor sees and mutates only its own resources.",
      },
    ],
    decisions: [
      {
        title: "Modular monolith",
        context:
          "The domain modules are tightly connected through one lifecycle.",
        alternatives:
          "Microservices per domain, or a single layer-based application.",
        decision:
          "Domain modules in one deployable service with one database.",
        reasoning:
          "The workflows are tightly connected and the project is at V1.",
        tradeoffs: "No horizontal scaling or independent deployment.",
        outcome:
          "A functional lifecycle with clear internal boundaries.",
      },
      {
        title: "Transactional donation workflow",
        context:
          "Recording a donation touches the donation, a unit, and the source record.",
        alternatives:
          "Sequential writes with compensating actions; eventual consistency.",
        decision:
          "One transaction for donation + unit + source state.",
        reasoning: "Partial persistence corrupts the lifecycle.",
        tradeoffs: "Transaction scope and contention grow with the workflow.",
        outcome: "Atomic donation records; no orphans.",
      },
      {
        title: "Unit-level inventory",
        context:
          "Inventory must support traceability and per-unit status.",
        alternatives: "Store aggregate counts per blood group.",
        decision: "BloodUnit rows with derived inventory views.",
        reasoning:
          "Traceability and per-unit lifecycle require unit-level records.",
        tradeoffs: "Inventory queries aggregate more rows.",
        outcome: "Availability reasons over persisted units.",
      },
      {
        title: "Request/offer model",
        context:
          "A request can be visible to many hospitals that respond independently.",
        alternatives:
          "One request addressed to one hospital; a single shared status.",
        decision:
          "General request + one response row per hospital + selection transition.",
        reasoning: "Multiple independent responses are the real domain.",
        tradeoffs: "Concurrency hardening is still future work.",
        outcome: "Basic accept/select/transfer implemented.",
      },
      {
        title: "Versioned REST API",
        context:
          "The web client needs a stable boundary while the backend evolves.",
        alternatives: "Unversioned routes, or GraphQL.",
        decision: "Expose the domain under /api/v1.",
        reasoning: "Creates room for API evolution.",
        tradeoffs: "Version discipline must be maintained.",
        outcome: "Stable client boundary.",
      },
    ],
    limitations: [
      "Inter-hospital allocation handles the basic accept/select/transfer path without stronger concurrency guarantees (row locks, reservation at accept-time)",
      "No caching, background workers, or notification system",
      "Blood-unit expiry processing is not automated",
      "Automated test coverage is incomplete",
      "Observability (structured logging, metrics, tracing) is not in place",
    ],
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "react",
      "nextjs",
    ],
    repo: "https://github.com/Anishmaniyar/Cruor",
    live: "https://cruor-drop.vercel.app/",
  },
  {
    slug: "snap",
    index: "04",
    name: "Snap",
    tagline:
      "A production-shaped URL shortener with JWT auth and an operator console.",
    summary:
      "Snap is a URL shortener built as a small production-shaped backend: Express 5 and Prisma behind PostgreSQL, JWT access and refresh tokens, collision-safe short-code generation, and a public redirect path with correct inactive/expired semantics. A browser console exposes the data and request flow, and the repository ships Docker Compose, CI, and k6 load scripts. The docs are candid about what is not there yet: no automated tests, no cache, and no refresh endpoint.",
    snapshot: [
      {
        label: "Stage",
        value: "Backend MVP + console",
        note: "Auth, URL CRUD, redirects, and an operator console.",
      },
      {
        label: "Data",
        value: "PostgreSQL 17 + Prisma 7",
        note: "User and Url models; one applied migration.",
      },
      {
        label: "Auth",
        value: "Access 15m · refresh 7d",
        note: "Bearer access token; refresh token issued but no refresh endpoint.",
      },
      {
        label: "Ops",
        value: "Docker · CI · k6",
        note: "Compose stack with Prometheus, Grafana, Loki, and Alloy.",
      },
    ],
    architecture: {
      intro: [
        "Snap is a pnpm workspace with an Express 5 API, a shared Prisma package, and a browser console. The API owns authentication, URL management, and the public redirect path; PostgreSQL is the source of truth.",
        "Requests pass through JSON parsing, request logging, metrics, and (for /urls) bearer authentication before reaching a controller and service. The redirect path is public and intentionally separate from the authenticated management routes.",
      ],
      components: [
        { name: "Browser console", role: "Overview, links, detail, flow, health" },
        { name: "Express 5 API", role: "Auth, URL routes, public redirect" },
        { name: "Middleware", role: "Request ID, metrics, auth, validation, errors" },
        { name: "Services + Prisma", role: "URL creation, lookup, ownership" },
        { name: "PostgreSQL", role: "User and Url rows" },
        { name: "Ops stack", role: "Prometheus, Grafana, Loki, Alloy, CI, k6" },
      ],
    },
    problemApproach: [
      "A URL shortener looks small until collisions, expiry, ownership, and redirect semantics are real. A generated code can collide; a custom alias can already be taken; a deleted or expired link must not redirect; and the public redirect path cannot require a login.",
      "Snap handles those cases at the boundaries. Creation validates input with Zod, retries generated codes up to five times on a unique-constraint collision, and returns 409 for a taken custom alias. Redirects distinguish missing/inactive (404) from expired (410). Management routes require a bearer token and scope reads to the owning user.",
      "The project is deliberately production-shaped rather than production-complete: structured logs, metrics, Docker Compose observability, CI, and load scripts are present, while tests, caching, CORS/Helmet, rate limiting, and token revocation are documented gaps.",
    ],
    howItWorks: [
      {
        title: "Sign up or log in",
        what: "Auth routes validate the body with Zod, hash or verify the password with bcrypt, and issue an access JWT (15 minutes) and a refresh JWT (7 days).",
        data: "Credentials → PostgreSQL User row → signed tokens.",
        why: "Authenticated management routes need a bearer identity.",
        failure:
          "Invalid credentials fail with 401. Logout is client-side only; there is no refresh endpoint and no server-side revocation.",
      },
      {
        title: "Create a link",
        what: "POST /api/v1/urls runs request logging, metrics, bearer auth, and Zod validation, then calls createShortUrl. A generated 6-character Base62 code retries up to five times on a unique collision; a custom alias gets one insert and returns 409 if taken.",
        data: "JSON → validation → service → Prisma → Url row; response includes shortUrl.",
        why: "The short code must be unique without turning collisions into user-visible failures.",
        failure:
          "400 for invalid bodies/aliases, 401 for auth, 409 for alias conflicts.",
      },
      {
        title: "Follow a link",
        what: "GET /:shortCode looks up the code, returns 404 when missing or inactive, 410 when expired, and otherwise a 302 redirect to the original URL.",
        data: "PostgreSQL read → HTTP 302 Location.",
        why: "The redirect path is public and must have correct HTTP semantics.",
        failure:
          "Each redirect is a database read; Redis is configured but no client exists, so there is no cache yet.",
      },
      {
        title: "Manage links",
        what: "Authenticated routes list the user's active links, read one by id, patch the destination or expiry, and soft-delete by setting isActive to false.",
        data: "API → Prisma reads and updates on rows owned by the user.",
        why: "Ownership keeps one user's links out of another's view.",
        failure:
          "Soft-deleted rows keep their unique short code, so codes are never reclaimed; there is no cleanup job for expired rows.",
      },
      {
        title: "Operate",
        what: "Request IDs and redacted pino logs make requests traceable; prom-client exposes counters and a latency histogram; Docker Compose runs the API, PostgreSQL, Prometheus, Grafana, Loki, and Alloy; CI runs the workspace scripts and k6 provides load scripts.",
        data: "Request → logs + metrics; Compose → observability stack.",
        why: "The backend is exercised with real operational tooling, not just code.",
        failure:
          "There are no unit/integration tests, no CORS or Helmet, and no rate limiting yet.",
      },
    ],
    highlights: [
      {
        title: "Collision-safe short codes",
        problem:
          "Random codes can collide, and custom aliases can already exist.",
        implementation:
          "Generate 6-character Base62 codes and retry up to five times on unique-constraint failure; insert a custom alias once and return 409 on conflict.",
        benefit:
          "Creation stays deterministic under contention without leaking database errors.",
      },
      {
        title: "Correct redirect semantics",
        problem:
          "Missing, inactive, and expired links are different outcomes.",
        implementation:
          "Separate checks return 404 for missing/inactive and 410 for expired; successful links return 302 with Location.",
        benefit: "Clients and crawlers get meaningful HTTP behavior.",
      },
      {
        title: "Soft delete with honest trade-offs",
        problem:
          "Hard deletes lose auditability; code reuse can confuse old links.",
        implementation:
          "Set isActive to false and keep the row and unique code.",
        benefit:
          "Deletion is reversible/auditable; the documented cost is that codes are never reclaimed.",
      },
      {
        title: "Production-shaped operations",
        problem:
          "A small API still needs request identity, metrics, and a reproducible environment.",
        implementation:
          "Request IDs, redacted pino logs, prom-client metrics, Compose observability, CI, and k6 scripts.",
        benefit:
          "The project can be operated and load-tested like a service, even before tests and hardening land.",
      },
    ],
    decisions: [
      {
        title: "pnpm workspace with a shared Prisma package",
        context:
          "The API, console, and database schema evolve together.",
        alternatives:
          "A single app with inline Prisma, or separate repositories.",
        decision: "apps/api, apps/web, and packages/database.",
        reasoning: "Shared schema and types across the API and console.",
        tradeoffs: "Workspace tooling and more moving parts.",
        outcome: "Backend and console evolve together.",
      },
      {
        title: "Collision strategy",
        context:
          "Short codes are random and custom aliases are user-supplied.",
        alternatives: "UUID-only codes, a URL hash, or no retry.",
        decision:
          "Random 6-character Base62 with bounded retries; custom aliases insert once.",
        reasoning: "Short codes with explicit collision handling.",
        tradeoffs: "Limited keyspace; retries add write attempts.",
        outcome: "Unique codes without user-visible collision errors.",
      },
      {
        title: "Soft delete + expiry",
        context:
          "Links need a lifecycle after creation and deletion.",
        alternatives: "Hard delete with cascade deletes.",
        decision:
          "isActive flag + expiresAt; 404/410 redirect semantics.",
        reasoning: "Preserve records and distinguish outcomes.",
        tradeoffs: "Codes are never reclaimed; no cleanup job.",
        outcome: "Clear redirect behavior with an auditable row.",
      },
      {
        title: "Observability-first MVP",
        context:
          "The API is small but should still be operable.",
        alternatives: "Add logging and metrics after launch.",
        decision:
          "Request IDs, pino redaction, prom-client, Compose observability, CI, and k6.",
        reasoning:
          "Make operational behavior visible while the API is small.",
        tradeoffs:
          "Tooling breadth exceeds test coverage; CORS/Helmet/rate limits are still missing.",
        outcome: "A production-shaped local stack with documented gaps.",
      },
    ],
    limitations: [
      "No unit or integration tests (Vitest/Supertest configured, no test files)",
      "No Redis client despite ioredis/REDIS_URL; redirects are one DB read each",
      "No CORS or Helmet; security headers remain a TODO",
      "No refresh-token endpoint; logout does not revoke server state",
      "No click analytics, rate limiting, idempotency, or expired-row cleanup",
      "Soft-deleted rows keep their unique short code, so codes are never reclaimed",
    ],
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "docker",
      "zod",
    ],
    repo: "https://github.com/Anishmaniyar/Snap",
  },
  {
    slug: "ley",
    index: "05",
    name: "Ley",
    tagline:
      "A single-node event broker with consumer-owned retries and explicit ordering.",
    summary:
      "Ley is a minimal log-based messaging broker: producers publish JSON over HTTP, consumers pull batches by offset, and the broker keeps an append-only in-memory log. V0.2 adds a long-running consumer runtime with deadline-based retries, exponential backoff with jitter, a dead-letter list, graceful shutdown, and explicit ordering guarantees. The broker stays deliberately small; progress and retry state belong to the consumer.",
    snapshot: [
      {
        label: "Model",
        value: "Single-node append-only log",
        note: "HTTP publish and pull by numeric offset.",
      },
      {
        label: "Durability",
        value: "In-memory only",
        note: "A broker restart loses every message.",
      },
      {
        label: "Retries",
        value: "Consumer-owned",
        note: "5 retries, exponential backoff, 30% jitter, dead-letter list.",
      },
      {
        label: "Verification",
        value: "105 passing tests",
        note: "tsc --noEmit clean; timing suites repeated (docs).",
      },
    ],
    architecture: {
      intro: [
        "Ley separates the broker from the consumer runtime. The broker validates and appends messages to an in-memory array, assigns the next offset synchronously, and serves batches by offset. It stores no consumer identity, committed offset, or retry state.",
        "The V0.2 consumer polls the broker, tracks its own offset, and serializes every message through one shared mutex. Failed messages move into a deadline-ordered retry queue; exhausted messages land in an in-memory dead-letter list.",
      ],
      components: [
        { name: "Publish/fetch API", role: "Express routes with Zod validation" },
        { name: "In-memory log", role: "Append-only array; offsets are array indices" },
        { name: "Producer clients", role: "Example order service" },
        { name: "Consumer runtime", role: "Polling loop + local offset" },
        { name: "Retry system", role: "Min-heap queue, wake signal, scheduler" },
        { name: "Shared mutex", role: "Global processing concurrency of one" },
      ],
    },
    problemApproach: [
      "A messaging broker has to answer two different questions: what messages exist, and how far a consumer has processed them. Coupling those concerns makes the broker complex. Ley keeps the broker as a log and pushes progress to the consumer.",
      "V0.1 establishes the log: synchronous append gives unique, gap-free offsets, structured clones isolate stored messages from callers, and reads see only a prefix of the log. V0.2 adds what a real consumer needs — retries that do not block new messages, deadline-based scheduling, jitter to avoid synchronized retry storms, bounded attempts, a dead-letter list, and shutdown that does not interrupt in-flight work.",
      "The design is explicit about what it does not provide: no durable offsets, no persistent retry queue, no consumer groups, no exactly-once processing, and no cross-process ordering. Those are future coordination concerns, not hidden assumptions.",
    ],
    howItWorks: [
      {
        title: "Publish",
        what: "POST /api/v1/messages validates the message with Zod, assigns the next offset from the current log length, appends a structured clone, and returns 201 with the offset.",
        data: "HTTP JSON → Zod → in-memory array append; offset = array index.",
        why: "The synchronous append block gives unique, gap-free offsets and preserves insertion order.",
        failure:
          "Malformed JSON or an invalid shape returns 400; rejected messages consume no offset. Unknown routes return 404. A restart loses all messages.",
      },
      {
        title: "Fetch",
        what: "GET /api/v1/messages?offset=&limit= validates params (defaults 0 and 10), slices the log, clones the messages, and returns them with offset and limit.",
        data: "In-memory array slice → JSON; empty array at or beyond the end.",
        why: "Consumers pull by offset and control their own progress; stable reads never see a partial or reordered message.",
        failure:
          "Invalid offset/limit returns 400. The broker does not track consumer identity or committed offsets.",
      },
      {
        title: "Process",
        what: "The example notification consumer polls a batch of 10 every 1,000 ms, processes messages sequentially, and advances its local offset only after success or after a failed message is successfully scheduled for retry.",
        data: "Broker batch → consumer offset manager → shared processMessageSafely → processor.",
        why: "A failed message must not block later messages, and progress belongs to the consumer.",
        failure:
          "If retry scheduling is rejected, the offset does not advance. Restarting a consumer resets its in-memory offset, so messages can replay.",
      },
      {
        title: "Retry",
        what: "A failed message becomes a RetryEntry with retry count, nextRetryAt, and structured lastError. The RetryQueue is a min-heap by deadline; the scheduler sleeps until the earliest deadline; delays are 2s × 2^retryCount capped at 20s with ±30% jitter, up to 5 retries (6 attempts).",
        data: "RetryEntry → min-heap → WakeUpSignal → RetryScheduler → shared processor.",
        why: "Earliest-deadline-first avoids FIFO head-of-line blocking; jitter prevents thundering herds; a wake signal avoids busy polling.",
        failure:
          "Exhausted messages move to an in-memory dead-letter list. Pending retries are lost on process exit; duplicate processing is possible.",
      },
      {
        title: "Serialize and shut down",
        what: "One shared AsyncMutex serializes normal and retry processing (global concurrency 1). On SIGINT/SIGTERM the consumer stops fetching, finishes the in-flight message, cancels queued mutex work, and stops the retry scheduler concurrently.",
        data: "Shutdown signal → AbortSignal → consumer drain + scheduler stop.",
        why: "A single concurrency point prevents normal and retry paths from racing; shutdown should not interrupt a half-processed message.",
        failure:
          "Cancelled work is not counted as a failed retry and does not advance the offset. Pending retry entries are lost; restart replays from offset 0.",
      },
      {
        title: "Ordering",
        what: "The broker's total order is append order, not timestamp order. Atomic offset assignment happens in one synchronous block; rejected messages create no gaps; reads see a stable prefix.",
        data: "Publish handlers → synchronous append → offsets.",
        why: "Consumers share one total order; per-key order is only a projection of it.",
        failure:
          "The guarantee depends on the publish path staying synchronous; adding persistence or await between reading and appending would require a mutex or queue.",
      },
    ],
    highlights: [
      {
        title: "Append-only log with clone isolation",
        problem:
          "Mutable caller references could corrupt stored messages, and asynchronous appends could create offset gaps.",
        implementation:
          "Module-level array; append pushes a structuredClone; read returns cloned slices; offset assignment is synchronous.",
        benefit:
          "Unique, gap-free offsets and stable reads; V0.2's ordering tests exercise concurrent publishing.",
      },
      {
        title: "Deadline-based retries, not FIFO",
        problem:
          "A FIFO retry queue makes an early-ready message wait behind a later deadline.",
        implementation:
          "Min-heap ordered by nextRetryAt, a WakeUpSignal, and a scheduler that sleeps until the earliest deadline.",
        benefit: "Retries execute in deadline order without busy polling.",
      },
      {
        title: "Backoff with jitter and a dead-letter list",
        problem:
          "Immediate or synchronized retries can hammer a failing dependency.",
        implementation:
          "2s base × 2^retryCount capped at 20s, ±30% jitter, 5 retries, structured lastError, then an in-memory dead-letter list.",
        benefit:
          "Failures get room to recover, retry storms are damped, and exhausted messages remain inspectable.",
      },
      {
        title: "One shared mutex across both paths",
        problem:
          "Normal polling and a due retry could process at the same time.",
        implementation:
          "Create one AsyncMutex in the consumer entry point and inject the same processMessageSafely into the poll loop and scheduler.",
        benefit:
          "Global processing concurrency is exactly one, with one place to change it.",
      },
      {
        title: "Shutdown without half-processed work",
        problem:
          "Shutdown mid-message can corrupt processing or miscount a cancelled retry.",
        implementation:
          "Abort in-flight fetches, finish the current message, cancel queued mutex work, stop the scheduler concurrently, and do not advance the offset on cancellation.",
        benefit:
          "A clean drain with explicit loss semantics for in-memory retries.",
      },
    ],
    decisions: [
      {
        title: "In-memory append-only log",
        context:
          "The broker needs a minimal log with clear offset semantics.",
        alternatives: "A PostgreSQL/Redis-backed log, or Kafka.",
        decision:
          "A module-level array with synchronous append and structured clones.",
        reasoning:
          "A minimal broker that makes ordering and offset semantics easy to reason about.",
        tradeoffs: "No durability, replication, or retention.",
        outcome:
          "V0.1 broker foundation with explicit loss on restart.",
      },
      {
        title: "Consumer-owned offsets and retries",
        context:
          "Progress and retry state need a home without complicating the broker.",
        alternatives:
          "Broker-managed consumer groups and retry queues.",
        decision: "The consumer tracks its own offset and retry state.",
        reasoning:
          "Keeps the broker small and separates progress from storage.",
        tradeoffs:
          "Progress and retries are lost on restart; duplicates are possible.",
        outcome:
          "V0.2 consumer runtime with local offset and retry scheduling.",
      },
      {
        title: "Min-heap + wake signal",
        context:
          "Failed messages need delayed retries in deadline order.",
        alternatives: "A FIFO retry queue, or setInterval polling.",
        decision:
          "A deadline-ordered min-heap and a notification-based wake signal.",
        reasoning: "Earliest retry first without busy polling.",
        tradeoffs:
          "In-memory only; custom queue/signal code to maintain.",
        outcome:
          "Deterministic retry ordering with tested timing behavior.",
      },
      {
        title: "One shared mutex",
        context:
          "The poll loop and retry scheduler both execute messages.",
        alternatives:
          "Separate mutexes for polling and retries; unbounded concurrency.",
        decision: "One mutex shared by both processing paths.",
        reasoning: "A single global concurrency guarantee.",
        tradeoffs: "Throughput is capped at one message at a time.",
        outcome:
          "Serialized processing and simpler shutdown semantics.",
      },
      {
        title: "Explicit ordering contract",
        context:
          "Concurrent publishing makes ordering easy to overclaim.",
        alternatives:
          "Promise timestamp ordering or stronger per-key ordering.",
        decision:
          "Document append order as the only total order; per-key is a projection.",
        reasoning:
          "Avoids claiming guarantees the implementation cannot keep.",
        tradeoffs:
          "Producers needing causal per-key order must serialize.",
        outcome:
          "Concurrency tests validate unique, continuous offsets and prefix reads.",
      },
    ],
    limitations: [
      "Broker, offsets, retry queue, and dead-letter list are in-memory; restart loses them",
      "No durability, replication, consumer groups, partitions, leases, or broker-managed ownership",
      "No exactly-once processing; side effects need idempotency",
      "No authentication, TLS, rate limiting, or message retention/compaction/TTL",
      "Ordering is append order only; no cross-process or stronger per-key guarantee",
    ],
    tech: ["typescript", "nodejs", "express", "zod", "vitest"],
    repo: "https://github.com/Anishmaniyar/Ley",
  },
  {
    slug: "curb",
    index: "06",
    name: "Curb",
    tagline:
      "Four atomic Redis rate-limit algorithms, with a distributed V1 design.",
    summary:
      "Curb is a Redis-backed rate-limiting toolkit for Node.js and TypeScript. Four algorithms — fixed window, sliding window counter, sliding window log, and token bucket — are implemented as atomic Redis Lua scripts and exercised by console test scripts. The V1 design puts stateless Curb instances behind Nginx with shared Redis state, but in the current tree the Express app mounts only a health route: the enforcement middleware exists as a module, not as an active request path.",
    snapshot: [
      {
        label: "Current status",
        value: "Algorithms implemented",
        note: "Four Lua scripts + manual console test scripts.",
      },
      {
        label: "Enforcement",
        value: "Not wired",
        note: "The Express app currently mounts only GET /health.",
      },
      {
        label: "V1 target",
        value: "Token Bucket",
        note: "Shared Redis state; stateless instances behind Nginx.",
      },
      {
        label: "Atomicity",
        value: "One Redis EVAL",
        note: "Read, decide, and write run inside a single Lua script.",
      },
    ],
    architecture: {
      intro: [
        "The V1 design is a shared-state rate limiter: clients hit Nginx, Nginx spreads requests across stateless Curb instances, and every instance checks the same Redis-backed token bucket. The check is one Lua EVAL, so the read-modify-write cycle cannot interleave across instances.",
        "The current source tree is earlier than that target. The four algorithms and their Redis key schemes are implemented, and two console scripts exercise them; the Express app mounts only a health endpoint, and the rate-limit middleware is not active.",
      ],
      components: [
        { name: "Nginx (V1 design)", role: "Load balances stateless Curb instances" },
        { name: "Curb instance", role: "Resolves identity and builds the rate-limit key" },
        { name: "rate-limit module", role: "Algorithms, service, middleware, types" },
        { name: "Redis", role: "Shared token-bucket state and atomic Lua execution" },
        { name: "Docker Compose", role: "Local Redis; V1 multi-instance stack in docs" },
        { name: "Test scripts", role: "Manual console checks for fixed window and token bucket" },
      ],
    },
    problemApproach: [
      "Rate limiting is a read-modify-write problem. If an instance reads a counter, decides, and writes it back with separate commands, two instances can both allow a request that should have been rejected. In-memory state makes it worse: a limit only holds for the instance that saw the request.",
      "Curb pushes the decision into Redis. Each algorithm runs as one Lua script that refills, consumes, and reports the result atomically, so any instance can serve any request and still enforce one shared limit. Keys include identity, HTTP method, and endpoint; timestamps are passed from Node as ARGV so Lua does not compute wall-clock time.",
      "The V1 design chooses token bucket for enforcement because it allows bounded bursts while enforcing an average refill rate. The other three algorithms remain as reference implementations. The trade-offs are explicit: Lua is harder to debug, Redis is a single point of failure in V1, and the mock identity is not real authentication.",
    ],
    howItWorks: [
      {
        title: "Route the request (V1 design)",
        what: "A client sends a request to Nginx, which forwards it to one of several stateless Curb instances.",
        data: "Client → Nginx → Curb instance.",
        why: "The point of the design is to prove a shared limit across instances.",
        failure:
          "The current app mounts only GET /health; the load-balanced path is a V1 target, not an active route.",
      },
      {
        title: "Resolve identity and build the key",
        what: "The instance resolves a mock caller identity and builds the key from identity, method, and endpoint.",
        data: "Request headers → identity → id:method:endpoint key.",
        why: "Limits are per client, per method, per endpoint.",
        failure:
          "Mock identity can be spoofed; real authentication is out of scope for V1.",
      },
      {
        title: "Run one atomic check",
        what: "The rate-limit service runs a single Redis EVAL. For token bucket it reads currentToken and lastRefill from a hash, lazily refills from elapsed time, consumes one token if available, and writes the new state.",
        data: "Node passes Date.now() as ARGV; Redis KEYS/ARGV; one Lua script performs read-decide-write.",
        why: "A single EVAL removes cross-instance races and reduces round trips.",
        failure:
          "Redis is required; a Redis outage has no HA fallback in V1. Lua logic is harder to read, test, and debug.",
      },
      {
        title: "Return the decision",
        what: "The script returns whether the request is allowed and the remaining budget. Allowed requests continue; rejected requests return 429.",
        data: "Lua result → service → middleware/route → HTTP response.",
        why: "The caller gets a consistent decision and visible budget.",
        failure:
          "The current tree does not mount the middleware, so no route is actually protected yet.",
      },
      {
        title: "Compare algorithms",
        what: "Fixed window uses INCR + EXPIRE; sliding window counter keeps current/previous buckets and a weighted estimate; sliding window log uses a sorted set with ZREMRANGEBYSCORE/ZCARD/ZADD; token bucket uses a hash with lazy refill.",
        data: "Redis strings, sorted sets, and hashes; TTLs set inside Lua.",
        why: "Different algorithms trade burst behavior, memory, and precision.",
        failure:
          "V1 enforces token bucket; the other three are reference implementations, and scripts are not preloaded with SCRIPT LOAD/EVALSHA.",
      },
    ],
    highlights: [
      {
        title: "Atomic Lua decisions",
        problem:
          "Separate Redis commands can race across instances and over-allow traffic.",
        implementation:
          "One EVAL per check; read, refill, consume, and write happen inside the script.",
        benefit:
          "Cross-instance consistency without distributed locks in application code.",
      },
      {
        title: "Token bucket for V1",
        problem: "Hard fixed windows punish legitimate bursts.",
        implementation:
          "Capacity + refill rate, lazy refill from elapsed time, one token per request.",
        benefit:
          "Bounded bursts with O(1) state per key; the trade-off is two policy parameters.",
      },
      {
        title: "Per-identity keys",
        problem:
          "A single global counter lets one caller consume everyone's budget.",
        implementation:
          "Key by identity, method, and endpoint; the sliding window counter adds a window segment.",
        benefit:
          "Independent budgets at the granularity the API needs.",
      },
      {
        title: "Four algorithms, one shape",
        problem:
          "Different policies need different Redis structures.",
        implementation:
          "Each algorithm returns { allowed, remaining, ... } and runs as one script; the module keeps all four together.",
        benefit:
          "A consistent integration surface and a reference set for future policies.",
      },
      {
        title: "Honest staging",
        problem: "Design docs can outrun the code.",
        implementation:
          "README and docs distinguish implemented algorithms, V1 design, and the current health-only app.",
        benefit:
          "The portfolio can describe the real state without claiming an active rate-limit path.",
      },
    ],
    decisions: [
      {
        title: "Token bucket for V1",
        context:
          "The API needs a policy that tolerates short bursts while enforcing an average rate.",
        alternatives:
          "Fixed window; sliding window counter; sliding window log.",
        decision: "Token bucket on the enforcement path.",
        reasoning:
          "Bounded bursts + average rate + O(1) memory.",
        tradeoffs: "Two parameters; not perfectly smooth pacing.",
        outcome:
          "V1 policy selected; other algorithms retained as references.",
      },
      {
        title: "Shared Redis state",
        context:
          "Application instances must stay stateless behind a load balancer.",
        alternatives:
          "Per-instance memory; sticky sessions; a relational database.",
        decision: "One shared Redis store.",
        reasoning:
          "Stateless instances need one source of truth for limits.",
        tradeoffs: "Network hop and a single point of failure in V1.",
        outcome: "Cross-instance consistency by design.",
      },
      {
        title: "One Lua script per check",
        context:
          "Read-modify-write must not interleave across instances.",
        alternatives:
          "Multiple commands; WATCH/MULTI with retries; application locks.",
        decision: "Single EVAL per check.",
        reasoning:
          "Atomic read-modify-write without application-level coordination.",
        tradeoffs: "Lua is harder to debug; logic split across TypeScript and Lua.",
        outcome: "Four algorithms implemented as atomic scripts.",
      },
      {
        title: "Feature modules + infrastructure split",
        context: "The rate-limit domain will grow as versions arrive.",
        alternatives: "Layer-based directories; a flat src.",
        decision:
          "src/modules/rate-limit, src/infrastructure/redis, src/shared.",
        reasoning:
          "Keep the domain cohesive and infrastructure replaceable.",
        tradeoffs: "Discipline needed to avoid leaks; light duplication.",
        outcome: "Rate-limit module is self-contained.",
      },
      {
        title: "Mock identity in V1",
        context:
          "Rate limiting needs identity, but real auth is out of scope.",
        alternatives: "JWT/OAuth; API keys; IP-only.",
        decision: "Mock header identity.",
        reasoning:
          "Focus V1 on the distributed limit, not authentication.",
        tradeoffs: "Spoofable; must be replaced before public deployment.",
        outcome:
          "Identity resolution isolated for later replacement.",
      },
    ],
    limitations: [
      "Rate-limit middleware is not mounted in the current Express app; only GET /health is exposed",
      "Algorithms are exercised by manual console scripts, not an automated test suite",
      "Single Redis node; no replication, Sentinel, Cluster, or HA",
      "Mock identity is spoofable; no real authentication",
      "No admin API, dashboard, persistent analytics, or dynamic per-tenant policy",
      "Lua scripts use EVAL, not SCRIPT LOAD/EVALSHA; docs describe a V1 target broader than the current tree",
    ],
    tech: ["typescript", "nodejs", "express", "redis", "docker"],
    repo: "https://github.com/Anishmaniyar/Curb",
  },
  {
    slug: "cacheflow",
    index: "07",
    name: "CacheFlow",
    tagline: "Distributed caching system — source not yet published.",
    summary:
      "CacheFlow is listed as a distributed caching project, but there is no public repository or design documentation to ground a detailed engineering case study. This page intentionally stops at what can be verified and will be expanded when the source is published.",
    snapshot: [],
    architecture: {
      intro: [],
    },
    problemApproach: [],
    howItWorks: [],
    highlights: [],
    decisions: [],
    limitations: [
      "No public repository or design documentation is available to verify implementation details.",
    ],
    tech: [],
    unavailable: {
      title: "Source not published",
      body: "CacheFlow is listed in the portfolio, but no public repository, README, or architecture document is available. To avoid inventing implementation details, the detailed case-study sections for this project are intentionally omitted. When the source is published, this page can be rebuilt with verified architecture, decisions, and limitations.",
    },
  },
];

export const CASE_STUDY_SLUGS = CASE_STUDIES.map((c) => c.slug);

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

export function getCaseStudyNeighbors(slug: string): {
  prev: CaseStudy;
  next: CaseStudy;
} {
  const index = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const prev = CASE_STUDIES[(index - 1 + CASE_STUDIES.length) % CASE_STUDIES.length];
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  return { prev, next };
}
