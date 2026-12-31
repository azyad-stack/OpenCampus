# Backend API

Use `http://127.0.0.1:8080` or the host port configured in Compose. Send `Content-Type: application/json` for JSON bodies. The API is available on localhost for development while authentication and ownership are being built.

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
| `DELETE /resources/{resourceId}` | Remove the file from Storage and its database record. |

Uploads have a 5 MiB limit. Empty uploads return `400` and oversize uploads return `413`. Files are stored in the private `lesson-resources` bucket. Use the API download link in the UI. If deletion fails after the metadata moves to `DELETING`, retry the same `DELETE`. Delete attachments before deleting their lesson, chapter, or course. Those parent deletions return `409` while an attachment remains.

## Quizzes and grading

Create or replace a quiz with a body like this:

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

To grade an attempt, send `POST {quizUrl}/attempts` using the IDs from the quiz detail response. The following UUIDs are examples.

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
| `POST /certificate` | Send `{"studentName":"Amélie Bennani"}`. Returns `201` for first issuance, or `200` for a retry with the same name. |
| `GET /certificate` | Read the certificate metadata. |
| `GET /certificate/pdf` | Download the PDF. |

A failed attempt or reissuance under a different name returns `409`. An unissued certificate returns `404`. Certificates contain the name, course, quiz, score, date, and certificate ID. The name is self-reported during local development. Deleting a quiz cascades to its saved attempts and certificates.
