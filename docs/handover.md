# OpenCampus team handover

This handover covers the integrated app running in local development. Use Jira project `EPELA` to assign and track the remaining work.

- [Project setup](../README.md)
- [Frontend guide](frontend.md)
- [Backend API](api.md)

## Integrated branch

Use `feature/full-app` for the team checkout. It brings the React frontend from `main` together with the current Spring Boot backend, Flyway migrations, Docker Compose configuration, and docs. Follow the [project setup](../README.md#get-the-full-app) to start both services. Each developer supplies their own ignored `backend/.env`. The video files remain in the shared development Storage bucket.

## System at a glance

```mermaid
flowchart LR
    Browser[React frontend] --> Proxy[Same-origin API proxy]
    Proxy --> Backend[Spring Boot API and Spring Security]
    Backend --> Database[Supabase PostgreSQL]
    Backend --> Storage[Private lesson-resources bucket]
    Flyway[Flyway migrations at startup] --> Database
```

Vite serves the local frontend on port `3000`. Docker publishes the backend on loopback, on port `8080` by default or `18080` in the current development setup. The backend runs on Java 25 and Spring Boot 4.2.1 with JPA, Flyway, Actuator, and PDFBox. The Docker build uses a separate Java build stage and runs the packaged backend as a non-root user.

## Implemented and verified

| Area | Delivered |
| --- | --- |
| Catalog and navigation | The live catalog is the homepage. Search ignores accents and case. The independent demo catalog contains 18 local courses with two lessons each. |
| Authoring | Instructors create, edit, and publish courses they own. Administrators manage all courses. The author workspace supports chapters, lessons, resource uploads, and quiz creation. Chapter and lesson positions determine ordering. |
| Lesson reader | Responsive syllabus, direct links to selected lessons, Markdown objectives and examples, tables, copyable code, exercises, and revealable corrections. Original lesson text remains supported. |
| Accounts and permissions | Student registration, session login and logout, a profile with the current role, and permission summaries in the admin panel. Spring Security handles CSRF and server-side authorization. An administrator can grant or revoke instructor access for non-admin accounts. |
| Resources and video | Private Supabase Storage, a 5 MiB per-file limit, download and inline playback routes, range requests for seeking, and WebVTT captions. Resource deletion can be retried if Storage fails. |
| Assessment | Weighted single-choice quizzes, version checks on submission, pass thresholds, persisted attempts, and PDF certificates issued under the account name. Learners can read their own records. |
| Published curriculum | Three French foundation courses on Git, SQL, and accessible React. They have 12 formatted lessons and six quizzes. Each course has a narrated, captioned video in the shared development database. |
| Design | A responsive workshop-style catalog with burgundy and cream accents, distinct course covers, a real Git exercise preview, and separate learner and author flows. |

## Supabase data model

In Table Editor, choose the **opencampus** schema for the configured project. OpenCampus manages application accounts through Spring Security, with the role stored in `opencampus.accounts.role`.

| Table | Records |
| --- | --- |
| `accounts` | Account identity, password hash, and `STUDENT`, `INSTRUCTOR`, or `ADMIN` role. |
| `courses` | Course title, description, publication status, and optional owner. Foundation courses and older unowned courses are administered by administrators. |
| `chapters` | Ordered chapters belonging to a course. |
| `lessons` | Ordered lessons belonging to a chapter, with plain text or Markdown content. |
| `lesson_resources` | Attachment metadata and upload or deletion state. The private Storage bucket holds the bytes. |
| `quizzes` | A lesson’s versioned questions, options, correct answers, points, and pass threshold. |
| `quiz_attempts` | Saved grades, quiz version at submission, and student account. Legacy anonymous attempts have no account ownership. |
| `quiz_certificates` | Issued certificate metadata, one row per passing attempt. |
| `flyway_schema_history` | Applied database migration history. |

The app connects to PostgreSQL from the backend. Storage requests also go through the backend. Keep the `opencampus` schema private to the application’s database connection and keep the Storage key in `backend/.env`.

### Migrating a development database

Flyway applies ordered migrations in [`backend/src/main/resources/db/migration`](../backend/src/main/resources/db/migration). The course, chapter, lesson, attachment, quiz, and certificate migrations build the initial model. The accounts migration adds course ownership and student IDs for new attempts. The two foundation-content migrations publish the courses and apply Markdown formatting to the original seeded lessons. The formatting migration matches the original content before updating, so it preserves edits made after seeding.

A fresh database gets the course, lesson and quiz records from Flyway. The six MP4 and WebVTT files in the shared development database were uploaded through the resource API. Upload media and captions in each new environment using the [frontend authoring guide](frontend.md#add-video-and-captions). Keep applied migration files intact and add a new version for future changes.

## Checks to rerun before sharing a build

| Check | Expected result |
| --- | --- |
| Docker and Flyway | Compose reports a healthy backend. `GET /actuator/health` reports `UP` and `GET /api/courses` returns the published catalog. |
| Account and role checks | Registration creates a student, the profile shows the current role, and the administrator can manage student and instructor assignments. A second instructor cannot open or edit a different instructor’s draft. |
| Media and nested IDs | A resource is downloadable from the correct lesson. Direct URLs for a private draft are restricted. A published MP4 plays and seeks with WebVTT captions. A child ID under the wrong parent is rejected. |
| Quiz and certificate | Correct answers produce a grade, failed attempts cannot receive a certificate, and a different account cannot retrieve the learner’s attempt or PDF. A stale quiz submission can be reloaded and retried. |
| Frontend | The Vite build succeeds. Verify search, mobile navigation, expandable corrections, keyboard controls, and lesson deep links against the running API. |

Use a dedicated test course and separate accounts for author and learner checks. Remove test attachments first, then delete the test course through the API so Storage cleanup runs. The backend has five course unit tests and one Spring context test. The context test uses the configured database and initializes Flyway. The implementation was also smoke-tested against the project’s Supabase service and through the frontend browser flow.

## Remaining work

| Priority area | Current boundary | Next deliverable |
| --- | --- | --- |
| Public deployment | Local Docker backend and Vite frontend are running. | Add CI and a dedicated staging database. Serve the built frontend, route `/api` on the same origin, configure TLS and secure cookies, and rerun the access checks. |
| Account lifecycle | Registration and role-based access are implemented. | Add email verification, password recovery, and sign-in abuse controls. |
| Enrollment and progress | Published lessons are open for reading. Grades are stored per account. | Define enrollment rules, record lesson completion and show each learner’s progress. |
| Collaboration and adaptive learning | The original prototype has sample screens. | Implement authenticated collaboration and define which progress and grading events drive recommendations. |
| Authoring parity | Editing and publication work in the frontend. Some actions are handled by the API. | Add frontend controls for replacing quizzes and deleting resources and content. |

Install the first administrator using the [setup guide](../README.md#set-up-the-first-administrator), then register teammates and grant **Formateur** in **Administration**. Record verification and deployment results in Jira `EPELA`.
