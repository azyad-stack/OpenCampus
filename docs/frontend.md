# Frontend guide

OpenCampus uses React 19, Vite 8, React Router, and Lucide icons. The live app serves a French course catalog, lesson reader, quiz and certificate flow, author workspace, and account administration. The Spring Boot API connects these screens to Supabase PostgreSQL and Storage.

- [Project setup and backend configuration](../README.md)
- [Backend API reference](api.md)
- [Team handover and remaining work](handover.md)

## Start the frontend

Use Node.js 25 and npm. Start the backend from the root of `feature/full-app`, then open a second PowerShell terminal in that root.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open [OpenCampus locally](http://127.0.0.1:3000/). The proxy targets `http://127.0.0.1:8080` by default.

If you publish the backend on port `18080`, save the following setting in the ignored `frontend/.env.local`. Restart Vite after changing the file.

```dotenv
OPENCAMPUS_BACKEND_URL=http://127.0.0.1:18080
```

| Setting | Purpose |
| --- | --- |
| `OPENCAMPUS_BACKEND_URL` | Server-side Vite proxy target for `/api`. The default is `http://127.0.0.1:8080`. |
| `VITE_USE_MOCK` | Set to `true` only to run the original in-browser prototype and its sample accounts. Keep it unset or `false` for live development. |

Vite proxies API requests in development and local preview. The browser calls the same origin as the frontend, which lets Spring Security session cookies and CSRF checks work through the proxy. Keep database credentials, Storage keys, and administrator bootstrap values in the backend environment.

| Command from `frontend/` | Result |
| --- | --- |
| `npm.cmd ci` | Installs the locked dependencies. |
| `npm.cmd run dev` | Starts Vite on loopback, normally at port `3000`. |
| `npm.cmd run lint` | Runs Oxlint. |
| `npm.cmd run build` | Writes the production frontend to `dist/`. |
| `npm.cmd run preview` | Serves the production build for a local check. |

Use `npm` in place of `npm.cmd` on macOS or Linux. A deployed static frontend needs an SPA fallback for routes such as `/cours/12` and a same-origin `/api` proxy to Spring Boot. Preserve range requests on the media endpoints. The Compose service currently runs the backend.

## Screens and access

| Route | Screen | Access |
| --- | --- | --- |
| `/` | Redirects to the published catalog | Public |
| `/catalogue` | Searchable catalog of published Supabase courses | Public |
| `/cours/:id` | Live course, syllabus, lesson content, attachments, videos and quizzes | Published content is public. Grading and certificates require sign-in. |
| `/demo` and `/demo/:slug` | Eighteen local sample courses and their two-lesson readers | Public |
| `/login` | Sign-in and student registration | Public |
| `/compte` | Account name, email, current role, permitted workspace links and sign-out | Signed-in account |
| `/formateur` | Draft creation and courses the signed-in author can manage | Instructor or administrator |
| `/formateur/:courseId` | Course presentation, publication and chapter management | Course owner or administrator |
| `/formateur/:courseId/chapitres/:chapterId/lecons/:lessonId` | Edit a lesson and add resources and quizzes | Course owner or administrator |
| `/admin` | Registered accounts, role permissions and role assignment | Administrator |

The lesson reader uses `?lecon=<lessonId>` to open a specific lesson. Links from a quiz to sign-in retain the course and lesson, so the reader returns there afterward. Production routes use the live API by default. The `/demo` route remains available in live mode, and the separate `VITE_USE_MOCK=true` switch starts the original prototype.

### Account roles

| App label | API role | Access |
| --- | --- | --- |
| Étudiant | `STUDENT` | Open published courses, submit quizzes and download certificates for their own attempts. This is the initial role for registration. |
| Formateur | `INSTRUCTOR` | Student access plus the author workspace for courses they own. |
| Administrateur | `ADMIN` | Manage all courses, including the foundation courses, and assign `STUDENT` or `INSTRUCTOR` to registered non-admin accounts. |

The current role is visible beside **Mon compte**. **Administration** lists the permissions of all three roles. To give a teammate author access, have them register, sign in as the administrator, then select **Formateur** next to their account and save. Administrators are provisioned through backend bootstrap. Spring Security enforces course ownership and private learner records on the server. The role UI refreshes when the browser window regains focus.

## Publish a course

1. Sign in as a formateur or administrator and open **Espace auteur**.
2. Enter the title and description under **Nouveau cours**, then save the draft.
3. Add a chapter, add a lesson, and save its content. Positions set the order within the course or chapter.
4. In the lesson editor, add resources under **Ressources** or a single-choice assessment under **Quiz**. Enter the pass threshold, the points per question, and the correct option for each question.
5. Return to **Présentation et publication**, choose **Publié**, and save. The author screen enables publication after a lesson exists. Choose **Brouillon** and save to take the course out of the public catalog.
6. Open the catalog in a guest window and verify the lesson from a learner’s perspective.

The UI supports creating and editing courses, chapters, and lessons, uploading resources, and creating quizzes. For replacing an existing quiz or deleting content and resources, use the [backend API](api.md). Deleting a quiz also removes its saved attempts and certificates.

### Write a lesson

Use Markdown for headings, lists, tables, inline commands, and fenced code. The reader shows the objective first, uses a distinct practice section, and puts the solution behind **Voir la correction**. Code examples include a copy button. Existing plain-text lessons can still be read.

````markdown
## Objectif

Vérifier les changements qui entreront dans le prochain commit.

## Exemple guidé

```bash
git status --short
git diff --cached
```

## Exercice

1. Préparez un seul bloc de modification.
2. Vérifiez le contenu de l’index.

## Correction

Le diff préparé contient uniquement le bloc sélectionné.
````

### Add video and captions

Upload an MP4 under **Ressources**. The limit is **5 MiB per file**. For French captions, upload a WebVTT file with the same base name, for example `Exercice Git.mp4` and `Exercice Git.vtt`. The reader pairs the files and offers native video controls and seeking. Other attachments appear as downloads. Spring Boot checks course access before serving bytes from the private `lesson-resources` bucket.

## Learn and earn a certificate

1. Open a published course and pick a lesson from **Programme**. On narrow screens, open the collapsed program to switch lessons.
2. Read the objective and example, watch the video if available, then try the exercise before revealing the correction.
3. In a lesson with a quiz, sign in and submit the answers. The server grades the attempt, keeps its result, and determines whether it passes.
4. After a passing result, use **Générer le certificat**, then **Télécharger le certificat PDF**. The certificate uses the account name. Each signed-in learner can access their own attempts and certificates.

## Where to make frontend changes

| Path under `frontend/` | Responsibility |
| --- | --- |
| `src/App.jsx`, `src/LiveApp.jsx` | Prototype switch, live routes, header, and responsive navigation. |
| `src/api/liveApi.js`, `liveAccounts.js`, `liveCourses.js` | Same-origin requests, CSRF handling, account endpoints and course endpoints. |
| `src/context/LiveAccountProvider.jsx`, `src/data/accountRoles.js` | Session state, current role and permission labels. |
| `src/pages/LiveAccountPages.jsx`, `src/pages/StudioPages.jsx` | Sign-in, profile, administration, and author workflows. |
| `src/components/CampusCatalog.jsx`, `src/pages/LiveCatalogPage.jsx` | Search, published course covers, catalog load states, and the Git exercise preview. |
| `src/pages/LiveCoursePage.jsx`, `src/components/CourseSyllabus.jsx`, `src/components/LessonContent.jsx`, `src/components/LiveQuizPanel.jsx` | Lesson navigation, Markdown, media, quizzes and certificates. |
| `src/campus.css`, `src/components/LessonContent.css`, `public/campus/` | Burgundy and cream theme, lesson styles, cover images and locally hosted Bricolage Grotesque with its license. |
| `src/data/demoCourses.js`, `src/pages/DemoCoursePage.jsx` | Local demo catalog and lesson reader. |

The workshop-style catalog and reader redesign drew on the [Unslop guide](https://github.com/heydamir/unslop).

## Frontend smoke test

- Run the lint and build commands, then open the published catalog. Search for a course, clear the filter, and verify the three foundation courses if connected to the shared development database.
- In one course, switch lessons, reload a lesson link, copy an example, and reveal its correction using the keyboard. On a phone-width viewport, verify the menu, syllabus, tables, and code blocks.
- Play a video with captions and seek to another point in the video. Download a lesson resource when available.
- Sign in as a student, check the role in **Mon compte**, pass one quiz, and open the generated certificate. Confirm the author and administration routes are restricted for that account.
- In a development or staging database, sign in separately as an instructor and administrator. Create and publish a disposable course, and test access using a second instructor. Clean up its resources before deleting the course.

If the catalog shows an error, check the backend health endpoint and the Vite proxy target. If it loads with zero results, check the selected Supabase project and whether its courses are `PUBLISHED`. If roles are missing, sign in to the live app and open **Mon compte**. Use one hostname consistently for the frontend during login and subsequent requests. If lesson videos are missing on a fresh database, check whether the MP4 and WebVTT files have been uploaded in that environment.
