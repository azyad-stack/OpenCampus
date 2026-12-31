# Backend API

Use `http://127.0.0.1:8080` or the host port configured in Compose. Send `Content-Type: application/json` for JSON bodies. `GET /actuator/health` returns the backend health status. See the [local setup guide](../README.md).

## Sessions and permissions

Keep the session cookie returned by `GET /api/auth/csrf` and accept cookie updates on subsequent requests. For each `POST`, `PUT`, `PATCH`, or `DELETE`, send the CSRF token in the header named by that response. Fetch another token after signing in or out. The `JSESSIONID` cookie is `HttpOnly` and `SameSite=Lax`. The session expires after 30 minutes of inactivity. Set `OPENCAMPUS_SECURE_COOKIES=true` on HTTPS deployments.

| Method and path | Behavior |
| --- | --- |
| `GET /api/auth/csrf` | Return the `headerName` and `token` to use on writes. Available to guests. |
| `POST /api/auth/register` | Send `email`, `name`, and `password` as JSON. Returns `201` and the new `STUDENT` account. |
| `POST /api/auth/login` | Send `email` and `password` as URL-encoded form fields. Returns `204` and establishes an HTTP session. |
| `GET /api/auth/me` | Returns the signed-in account. |
| `POST /api/auth/logout` | Ends the session and returns `204`. |
| `GET /api/admin/users` | Return an array of accounts for an administrator. |
| `PATCH /api/admin/users/{id}/role` | Send a JSON `role` of `STUDENT` or `INSTRUCTOR` for a non-administrator account. Returns the updated account. |

An account response contains `id`, `email`, `name`, and `role`. Registration accepts a valid email of up to 254 characters, a name of up to 120 characters, and a password of 12 to 128 characters. Email addresses are trimmed and lowercased. Registration returns `409` when an email is already taken. Invalid credentials and missing sessions on protected reads return `401`. Missing or invalid CSRF tokens and insufficient write permissions return `403`.

The public catalog lists only published courses. Chapters, lessons, attachments, and quiz prompts under a published course are readable without an account. Instructors manage their own content and administrators manage all content. Use `GET /api/courses/mine` to list the courses the signed-in author can manage. The published catalog and managed list use the same course response format. Older unowned courses and the foundation courses are managed by administrators.

### PowerShell session example

Run this with an existing development account. Use the same web session for each request. The credential dialog keeps the password out of the command history.

```powershell
$baseUrl = 'http://127.0.0.1:18080'
$credential = Get-Credential -Message 'Enter your OpenCampus email and password'
$csrf = Invoke-RestMethod "$baseUrl/api/auth/csrf" -SessionVariable openCampusSession
$headers = @{ $csrf.headerName = $csrf.token }

Invoke-RestMethod "$baseUrl/api/auth/login" -Method Post -WebSession $openCampusSession `
    -Headers $headers -ContentType 'application/x-www-form-urlencoded' -Body @{
        email = $credential.UserName
        password = $credential.GetNetworkCredential().Password
    }

Invoke-RestMethod "$baseUrl/api/auth/me" -WebSession $openCampusSession
$csrf = Invoke-RestMethod "$baseUrl/api/auth/csrf" -WebSession $openCampusSession
$headers = @{ $csrf.headerName = $csrf.token }
Invoke-RestMethod "$baseUrl/api/auth/logout" -Method Post -WebSession $openCampusSession -Headers $headers
```

## Course content

Each collection supports `GET` to list and `POST` to create. Append `/{id}` to read (`GET`), update (`PUT`), or delete (`DELETE`) an item. A successful create returns `201` and a `Location` header. A successful delete returns `204`.

| Collection | Path | Request fields |
| --- | --- | --- |
| Courses | `/api/courses` | `title`, `description`, and optional `status` on update |
| Chapters | `/api/courses/{courseId}/chapters` | `title`, `position` |
| Lessons | `/api/courses/{courseId}/chapters/{chapterId}/lessons` | `title`, `content`, `position` |
| Quizzes | `/api/courses/{courseId}/chapters/{chapterId}/lessons/{lessonId}/quizzes` | `title`, `passingPercent`, `questions` |

Course creation sets the status to `DRAFT`. Update accepts `DRAFT` or `PUBLISHED` and keeps the current status if omitted. Chapter and lesson positions are positive integers starting at 1. Lists sort by position, then ID. Invalid bodies return `400`, and a resource under the wrong parent path returns `404`.

## Lesson attachments

Append `/resources` to the lesson URL.

| Method and suffix | Behavior |
| --- | --- |
| `POST /resources` | Upload one multipart part named `file`. Returns metadata and a `Location` header. |
| `GET /resources` | List attachments. |
| `GET /resources/{resourceId}` | Read attachment metadata and status. |
| `GET /resources/{resourceId}/download` | Download the file as an attachment. |
| `GET /resources/{resourceId}/playback` | Serve an MP4 video or a WebVTT caption file inline. The endpoint accepts HTTP byte ranges for seeking. |
| `DELETE /resources/{resourceId}` | Remove the file from Storage and its database record. |

Uploads have a 5 MiB limit. Empty uploads return `400` and oversize uploads return `413`. Files are stored in the private `lesson-resources` bucket. The API tracks uploads and deletions with `UPLOADING`, `READY`, and `DELETING` states. Serve downloads through the API using `READY` resources. If deletion fails after the metadata moves to `DELETING`, retry the same `DELETE`. Delete attachments before deleting their lesson, chapter, or course. Those parent deletions return `409` while an attachment remains.

Resource metadata includes `playbackType` for `.mp4` and `.vtt` files. Playback uses the same course access checks as downloads and returns `415` for other file types. It returns `200` for a full file and `206` for a supported byte range. Upload French captions with the same base filename as the video, for example `Exercice Git.mp4` and `Exercice Git.vtt`.

## Quizzes and grading

The following JSON body creates or replaces a quiz.

```json
{
  "title": "Java basics",
  "passingPercent": 75,
  "questions": [
    {
      "prompt": "Which keyword declares a Java class?",
      "points": 3,
      "options": ["class", "struct"],
      "correctOptionIndex": 0
    }
  ]
}
```

Quizzes support 1 to 50 single-choice questions. Each has 2 to 6 distinct options, a zero-based correct option index, and 1 to 100 points. `passingPercent` is an integer from 0 through 100. The quiz detail response includes the current `version` and the question and option IDs. All quiz responses keep the answer key server-side. An edit replaces the quiz definition and changes the version and question and option IDs.

To grade an attempt, sign in and send `POST {quizUrl}/attempts` using the IDs from the quiz detail response. The following UUIDs are examples.

```json
{
  "quizVersion": 0,
  "answers": [
    {
      "questionId": "00000000-0000-0000-0000-000000000001",
      "optionId": "00000000-0000-0000-0000-000000000002"
    }
  ]
}
```

Unanswered questions earn zero points. Duplicate answers and options from another question return `400`. A stale quiz version returns `409`. Reload the quiz before resubmitting. A successful response contains the attempt ID, earned and possible points, percentage, and `passed`. Read the saved result with `GET {quizUrl}/attempts/{attemptId}`. Previously graded results retain their scores after quiz edits.

## Certificates

Append `/certificate` to the saved attempt URL.

| Method and suffix | Behavior |
| --- | --- |
| `POST /certificate` | Issue a certificate for the signed-in account, with no request body. Returns `201` for first issuance or `200` for a retry. |
| `GET /certificate` | Read the certificate metadata. |
| `GET /certificate/pdf` | Download the PDF. |

A failed attempt returns `409`. An unissued certificate or a request by another account returns `404`. Certificates contain the registered account name, course, quiz, score, date, and certificate ID. Attempts made before accounts were introduced remain in the database without a verified owner and cannot be retrieved through the signed-in learner endpoints. Deleting a quiz cascades to its saved attempts and certificates.
