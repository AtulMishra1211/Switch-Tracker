# Achievers

Open Achievers.html to preview the app in a browser. Changes stay in this browser on this device. Use the same browser and address to keep your history. File previews, installed apps and hosted copies may have separate storage. Clearing site data removes plans. The toggle switches local profiles without authentication or sync.

## Install on phones
Publish the contents of public/ on a static HTTPS host such as Netlify. No build command or environment variables are needed. Open that address on each phone, then use Share > Add to Home Screen in iPhone Safari or Install app / Add to Home screen in Android Chrome. Open once online so the service worker can cache the app.

## Daily use
Choose Atul or Ritika. Roadmap holds tasks by topic. Schedule a task by editing its date. The daily list combines scheduled tasks and events. The weekly goal counts completed tasks from Monday through Sunday. Atul has editable sample tasks, Ritika starts empty.

Upcoming > Add event saves a one-hour event locally. For phone alerts, download and import the calendar file or open Google Calendar, then check the alert and save. The event time uses the device time zone. Calendar imports are separate copies. Adjust or remove them manually after changes. No background push server is included.

## Development
Run python -m http.server 4173 --directory public and open http://localhost:4173. Run node test.cjs with Node 24 to check planner logic. Run node build.cjs to regenerate the portable HTML. Increment the cache version in sw.js when changing offline assets.
