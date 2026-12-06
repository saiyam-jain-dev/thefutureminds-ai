# TheFutureMinds.ai

Full-stack 1:1 AI & Tech Career Mentorship platform built with Next.js 15, Tailwind CSS v4, SQLite WAL (`node:sqlite`), custom search/recommendation algorithms, dual Razorpay + Paytm payment gateway adapters, and a multi-worker Load Balancer.

## Core Architecture

- **Persistent SQLite WAL Database (`src/lib/db.ts`)**: Stores mentors, custom 1:1 services, job portals, blog articles & comments, workshops & seat caps, promo coupons, reviews, bookings with atomic slot locking (`UNIQUE` partial index preventing double-bookings), payment orders, revenue splits, and mentor payout withdrawals.
- **Fast Search & Matching Engine (`src/lib/engine.ts`)**:
  - `PrefixTrie` + Inverted Token Index + BM25 + Damerau-Levenshtein typo tolerance for instant mentor discovery.
  - TF-IDF Vector Space + Cosine Similarity recommender (`GET /api/mentors/[slug]`, `POST /api/match`) generating match percentages and a 4-week prep roadmap.
  - O(1) Doubly-Linked-List `LRUCache` with TTL and Token Bucket rate limiter + `p50`/`p95`/`p99` latency ring buffer.
- **Dual-Mode Payment Gateway (`src/lib/payments.ts`, `/api/payments/*`)**:
  - **Live / Test Razorpay** (`createLiveRazorpayOrder` + `checkout.js` + `HMAC-SHA256` signature verification).
  - **Live / Staging Paytm** (`createLivePaytmOrder` + AES-128-CBC / SHA-256 checksum verification).
  - **Cryptographic Sandbox Fallback** supporting UPI VPA validation, Card Luhn Mod-10 + 3DS OTP (`123456`), NetBanking ACS, atomic slot lock, and booking refunds.
- **Two-Sided Business Portals**:
  - Mentee Workspace (`/dashboard`): Reschedule, cancel & auto-refund, `.ics` calendar export, ticket tracking, live cluster telemetry.
  - Mentor Studio (`/mentor-portal`): Edit profile & bio, manage weekly open slots, add paid 1:1 service packages, track net earnings, request UPI/bank payouts.
  - Founder Admin Console (`/admin`): GMV / commission revenue / PG fees / payout processing (`UTR`), approve/reject mentor applications, publish jobs, blog articles, workshops, promo coupons, and configure gateway keys.
- **Multi-Worker Load Balancer (`server/cluster-lb.mjs`)**: Least-Connections + EWMA latency routing across worker processes with HTTP Keep-Alive socket pools, Singleflight request coalescing, edge response LRU caching, and auto-respawn (`/api/lb-status`).

## Local Setup

```bash
npm install
npm run build
npm run start
```

Server starts at `http://localhost:3001`. Copy `.env.example` to `.env.local` (or configure via `/admin`) to switch between Sandbox and Live Razorpay / Paytm merchant credentials.
