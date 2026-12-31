# OpenCampus frontend

The React app displays the live course catalog, Markdown lessons, captioned videos, graded quizzes, and PDF certificates. Instructors and administrators use the author workspace to publish courses. Administrators manage account roles.

Start Spring Boot using the [project setup guide](../README.md). From this directory, run the following PowerShell commands with Node.js 25 installed.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [OpenCampus locally](http://127.0.0.1:3000/). Vite proxies `/api` to port `8080` by default. If your backend uses another port, set `OPENCAMPUS_BACKEND_URL` in `frontend/.env.local`. Keep Supabase credentials in `backend/.env`.

- [Frontend guide](../docs/frontend.md) covers routes, account roles, authoring, video captions, the demo, builds, and smoke tests.
- [Backend API reference](../docs/api.md) covers sessions, permissions and endpoint behavior.
- [Team handover](../docs/handover.md) covers the Supabase tables, implemented features, and the remaining work.
