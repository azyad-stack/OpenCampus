# OpenCampus

OpenCampus is an e-learning platform with a React 19 frontend and a Java 25 Spring Boot backend. It supports account roles, course authoring and publication, structured lessons, captioned videos, graded quizzes, and PDF certificates. Supabase hosts PostgreSQL and the lesson files.

- [Frontend guide](docs/frontend.md) covers setup, screens, roles, course authoring, and verification.
- [Backend API reference](docs/api.md) covers sessions, permissions, course endpoints, uploads, grading, and certificates.
- [Team handover](docs/handover.md) covers both working copies, the data model, verification, and work remaining before public deployment.

## Get the full app

Open a PowerShell terminal in the directory where you want the project. The `feature/full-app` branch contains the frontend, backend, and docs in one checkout.

```powershell
git clone --branch feature/full-app https://github.com/azyad-stack/OpenCampus.git
Set-Location OpenCampus
```

Run the Docker commands from this root directory. Compose starts the API and the built frontend together. You'll need access to a Supabase development project or credentials shared privately by the team.

## Run OpenCampus with Docker

Use Docker with Linux containers and Docker Compose 2.30 or newer. In a fresh checkout, copy the template from the repository root and fill in `backend/.env`.

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
```

| Variable | Value |
| --- | --- |
| `DB_URL` | Supabase session pooler JDBC URL, starting with `jdbc:postgresql://` and using `sslmode=require` |
| `DB_USER`, `DB_PASSWORD` | Supabase database credentials |
| `SUPABASE_URL`, `SUPABASE_STORAGE_KEY` | Supabase API URL and server-side key for lesson attachments |
| `OPENCAMPUS_ADMIN_EMAIL`, `OPENCAMPUS_ADMIN_NAME`, `OPENCAMPUS_ADMIN_PASSWORD` | Optional one-time settings for the first administrator. |
| `OPENCAMPUS_SECURE_COOKIES` | Set to `true` when serving the app and API over HTTPS. The local HTTP default is `false`. |

Write each setting as `KEY=value` on its own line, with unquoted values. Share credentials through the team's approved private channel. Git ignores `backend/.env`, and Compose passes its values to the container at runtime. Omit the Storage settings if you only need the database-backed features. File upload and download require both Storage settings.

Use the host and port from the Supabase session pooler connection details. Put the username and password in their own settings, as shown with placeholders below.

```dotenv
DB_URL=jdbc:postgresql://POOLER_HOST:5432/postgres?sslmode=require
DB_USER=postgres.PROJECT_REF
DB_PASSWORD=YOUR_DATABASE_PASSWORD
```

```powershell
docker compose up --build --wait
docker compose ps
(Invoke-RestMethod http://127.0.0.1:8080/actuator/health).status
(Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8080/api/courses).StatusCode
```

Open [OpenCampus](http://127.0.0.1:3000/) once both services start. Set `OPENCAMPUS_WEB_PORT` before startup to use another frontend port. Nginx forwards `/api/` to the backend inside Compose.

In the course reader, **Leçon terminée** updates your checklist. Reopening a course resumes the last lesson unless the link specifies a valid lesson. Progress stays in this browser per account and course. Guests share a browser checklist. These marks do not affect grading or certificate eligibility.

Expect `UP` for health and `200` for the course list. Flyway applies the schema migrations and publishes the three foundation courses in the configured Supabase database. Docker exposes the API on localhost by default.

If port 8080 is occupied, set `$env:OPENCAMPUS_HOST_PORT = '18080'` before starting Compose and use port 18080 in the checks. Use `docker compose config --quiet` to validate the Compose file without printing credential values.

```powershell
docker compose down
```

This stops both local containers. Supabase continues to host the database and uploaded files.

## Optional frontend development with Vite

To free port 3000 for Vite, run `docker compose stop frontend` or start only the API with `docker compose up --build --wait backend`.

Use Node.js 25 and npm. Open a second PowerShell terminal in the repository root and run the following commands.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open [the local app](http://127.0.0.1:3000/). Vite forwards `/api` to `http://127.0.0.1:8080` by default. If you set `OPENCAMPUS_HOST_PORT` to `18080`, add `OPENCAMPUS_BACKEND_URL=http://127.0.0.1:18080` to the ignored `frontend/.env.local` and restart Vite. The [frontend guide](docs/frontend.md) covers the prototype flag and production builds.

## Set up the first administrator

On a fresh database without an administrator, supply `OPENCAMPUS_ADMIN_EMAIL`, `OPENCAMPUS_ADMIN_NAME`, and `OPENCAMPUS_ADMIN_PASSWORD` for one backend startup. If you use Compose, temporarily add them to the ignored `backend/.env`. Use a unique password of at least 16 characters. Use an email that has not already been registered in OpenCampus. After the backend becomes healthy, remove the bootstrap settings from `.env` and recreate the container. The account remains in PostgreSQL, with its password stored as a hash.

In the frontend, sign in under **Connexion**. Under **Administration**, assign **Formateur** to any registered teammate who should create and publish courses. An instructor can edit their own courses. An administrator can edit any course, including the foundation courses.

The current role appears beside **Mon compte**. To inspect the data in Supabase, open **Table Editor** in the configured project and select the **opencampus** schema. Application roles are in the `role` column of `opencampus.accounts`. OpenCampus accounts are managed by Spring Security. Change instructor access through **Administration** in the app.

## Foundation courses and lesson media

On a new database, Flyway publishes **Git en équipe**, **SQL pour un catalogue de cours**, and **Construire une interface accessible avec React**. Their 12 lessons include worked examples and revealable solutions, and they have six graded quizzes. The shared development database also has one captioned tutorial per course. Video and caption files are uploaded separately through the author workspace because they live in the private `lesson-resources` Storage bucket. See the [guide to attaching videos and captions](docs/frontend.md#add-video-and-captions).

## Run and test without Docker

Use JDK 25. From the repository root, run the Maven Wrapper in `backend/`. Spring Boot reads the same `.env` file from that directory.

```powershell
Set-Location backend
.\mvnw.cmd spring-boot:run
```

On Linux or macOS, use `./mvnw` in place of `.\mvnw.cmd`. The backend defaults to `127.0.0.1:8080`.

The course unit tests run without a database. The Spring context test connects to the configured development database and runs Flyway at startup.

```powershell
.\mvnw.cmd '-Dtest=CourseServiceTest' test
.\mvnw.cmd test
```
