# Achievers

## Shared plans with Supabase

1. In the correct Supabase project, run `supabase/achievers.sql` once in SQL Editor. This creates two empty plan slots. A signed-in user has no access until added as a member.
2. In Authentication → Users, create a confirmed email/password account for each person. Copy each user's UUID. Never use the database password as a login.
3. In Table Editor → achievers_members, add one row per account. Put Atul or Ritika in `profile` and the corresponding Auth UUID in `user_id`. Either member can edit both plans. Remove a membership to revoke future database access.
4. Use Node 24, Python 3 and `npm ci`. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. The database password is unnecessary. Run `npm run dev` and open http://127.0.0.1:4173. Choose Sign in to sync. For hosting, set the same two public variables, build with `npm run build` and publish only dist/ over HTTPS.
5. Each profile starts with editable defaults. Before saving the first cloud change, choose Import local plan to share that browser's existing plan for the selected profile. This option requires the same origin and browser storage. Local and shared copies stay separate.
6. Check both accounts by changing one task and refreshing the other device. While visible, the app checks for changes every 25 seconds unless a dialog or unsaved change is open. When browser storage is available, pending edits are stored on this device by account and profile. A failed write retries when connectivity returns. After reopening, sign in to the same account and select the edited profile to recover its draft. If a newer revision exists, download the JSON draft before choosing Reload shared version and manually reapply your changes. Sign out on shared devices.

Run `npm test` for local and mocked sync tests. These do not contact Supabase.

## Local preview only

Open Achievers.html to preview the app in a browser. Changes stay in this browser on this device. Use the same browser and address to keep your history. File previews, installed apps and hosted copies may have separate storage. Clearing site data removes plans. The toggle switches local profiles without authentication or sync.

### Install the local-only version on phones
Publish the contents of public/ on a static HTTPS host such as Netlify. No build command or environment variables are needed. Open that address on each phone, then use Share > Add to Home Screen in iPhone Safari or Install app / Add to Home screen in Android Chrome. Open once online so the service worker can cache the app.

## Daily use

### Applications

Open Applications in the sidebar or the mobile menu. Select Atul or Ritika, then choose Add job or Import jobs. Paste the block from the daily job report, one role per line, with no header.

```text
Company|Role|Location|Pay|Hiring contact|HTTPS job URL|YYYY-MM-DD
```

Company and role are required. Leave the last field empty for saved jobs, keeping the trailing pipe. A date indicates a confirmed application. Reimporting matching rows fills missing fields without replacing your notes or an existing application date. Use distinct posting URLs for different openings with the same role at one company. Tick Applied to use today's date or edit to enter an earlier date.

The daily report and private Gmail confirmation tracker are separate from the app. Import updates manually. Both signed-in members can see both profiles. Keep private inbox links, access tokens and personal correspondence out of imports. Jobs use the existing Supabase plan JSON and need no schema changes.

LeetCode Weekly (Sunday 08:00 IST, 90 minutes) and CodeChef Starters (Wednesday 20:00 IST, 120 minutes) appear automatically on both profiles. Times display in the device time zone. These are recurring schedule estimates. Follow the platform links for registration, changes or cancellations. Tap a contest bell once per series to add a repeating event to your calendar. The ICS file requests a 30-minute alert. Check the calendar's own notification settings. On the contest day, use the checkbox to track attendance for the selected profile.
Choose Atul or Ritika. Roadmap holds tasks by topic. Schedule a task by editing its date. The daily list combines scheduled tasks and events. The weekly goal counts completed tasks from Monday through Sunday. Atul has editable sample tasks, Ritika starts empty.

Upcoming > Add event creates a one-hour calendar entry for export. For phone alerts, download and import the calendar file or open Google Calendar, then check the alert and save. The event time uses the device time zone. Calendar imports are separate copies. Adjust or remove them manually after changes. No background push server is included.

## Development
Run python -m http.server 4173 --directory public and open http://localhost:4173. Run node test.cjs with Node 24 to check planner logic. Run node build.cjs to regenerate the portable HTML. Increment the cache version in sw.js when changing offline assets.
