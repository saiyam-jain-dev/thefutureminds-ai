# The Future Minds local preview

Run Node 22.13 or later, npm ci, npm run dev and npm run jobs:watch in a separate terminal. The default dev port is 3001. The current review instance uses 3421. For tests, set LOCAL_URL to the instance address and run npm test with Chrome installed.

## Local data

The ignored data folder holds the SQLite accounts, password hashes, AI quotas and the employer archive. Browser storage holds planner tasks, submissions, job log and bookmarks. Set SESSION_SECRET in .env.local to a long random value to keep sessions across restarts. GROQ_API_KEY and OPENROUTER_API_KEY are server environment variables. The user chooses the provider and checks consent before a submission. The service limits each account to five attempts per UTC day. There is no mailing integration.

## Job publication

The background watcher checks every 15 minutes and refreshes after six hours. Run npm run jobs:refresh for an immediate refresh. The public feeds come from Ashby and SmartRecruiters. Eligibility is a title and job-level heuristic. Always verify details with the employer before sharing. The fresh list uses the publication timestamp and a rolling 48-hour cutoff. Older pages keep their URLs. A vacancy can close at the employer before we learn about it. Naukri, Indeed and Google Jobs are external searches only. Use a licensed feed before adding automated imports from them.

Share /jobs?jobid=ID or /jobs/ID. For a manually verified role, add a unique lowercase ID to src/data/jobs.ts and a numeric stamp in UTC milliseconds for fresh placement. Omit the stamp for archive-only links. Never recycle the ID. Set closed to true when an employer withdraws a manually added posting.

## Production setup

The Vercel project for thefutureminds.ai is thefutureminds-sale. It uses the Next.js preset and default output directory. The GitHub workflow refreshes the public job-feed branch every six hours. Vercel reads it with a ten-minute cache and a bundled fallback. Keep all personal data out of the feed.

Registration and resume generation are available only in local development. The production middleware pauses account routes, the legacy backend and resume APIs until hosted storage is ready. Run npm run report:users to export all registered accounts in the local database to reports/registrations.csv. This private export includes names, phone numbers, emails and registration dates. Account creation does not subscribe users to marketing.

For the community page set WHATSAPP_COMMUNITY_URL and INSTAGRAM_COMMUNITY_URL when both channels are ready. Keep credentials out of source control. The course, recruiter lookup, playground, general compiler and automatic applications are outside this preview.
