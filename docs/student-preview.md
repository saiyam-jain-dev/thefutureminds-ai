# The Future Minds local preview

Run Node 22.13 or later, npm ci, npm run dev and npm run jobs:watch in a separate terminal. The default dev port is 3001. The current review instance uses 3421. For tests, set LOCAL_URL to the instance address and run npm test with Chrome installed.

## Local data

Account data is in Neon Postgres. The ignored .env.local file contains the linked branch connection. Confirm NEON_BRANCH before writing data. Use a separate Neon branch for synthetic accounts. Run node --env-file=.env.local server/apply-schema.mjs BRANCH_NAME on a new database to create the future_minds schema. Set DATABASE_URL, SESSION_SECRET, GROQ_API_KEY and OPENROUTER_API_KEY in the production environment. Only the boolean account availability flag reaches client code.

The job application log, planner, bookmarks and study progress stay in browser storage. The provider receives resume text after confirmation. Only an explicit save stores an edited draft in the account. Each account has five generation attempts per 24-hour window.

## Job publication

The background watcher checks every 15 minutes and refreshes after six hours. Run npm run jobs:refresh for an immediate refresh. The public feeds come from Ashby and SmartRecruiters. Eligibility is a title and job-level heuristic. Always verify details with the employer before sharing. The fresh list uses the publication timestamp and a rolling 48-hour cutoff. Older pages keep their URLs. A vacancy can close at the employer before we learn about it. Naukri, Indeed and Google Jobs are external searches only. Use a licensed feed before adding automated imports from them.

Share /jobs?jobid=ID or /jobs/ID. For a manually verified role, add a unique lowercase ID to src/data/jobs.ts and a numeric stamp in UTC milliseconds for fresh placement. Omit the stamp for archive-only links. Never recycle the ID. Set closed to true when an employer withdraws a manually added posting.

## Production setup

The Vercel project for thefutureminds.ai is thefutureminds-sale. It uses the Next.js preset and default output directory. The GitHub workflow refreshes the public job-feed branch every six hours. Vercel reads it with a ten-minute cache and a bundled fallback. Keep all personal data out of the feed.

The production middleware keeps the legacy SQLite APIs offline. Open the Neon SQL editor on the production branch and run SELECT * FROM future_minds.registration_report ORDER BY created_at DESC to view all registrations. Run npm run report:users with the linked branch owner credentials to refresh reports/registrations.csv. This private export includes names, phone numbers, emails and registration dates. Account creation does not subscribe users to marketing.

For the community page set WHATSAPP_COMMUNITY_URL and INSTAGRAM_COMMUNITY_URL when both channels are ready. Keep credentials out of source control. The course, recruiter lookup, playground, general compiler and automatic applications are outside this preview.
