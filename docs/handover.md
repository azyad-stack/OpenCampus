# Team handover

This handover describes the code on `feature/backend-setup`. Use Jira project `EPELA` to assign the remaining work and track integration across branches.

## What is ready

- Java 25 and Spring Boot backend with validation, JPA, Actuator, and Flyway migrations in the `opencampus` PostgreSQL schema.
- Course, chapter, and lesson CRUD, including nested IDs and chapter and lesson ordering.
- Private Supabase Storage attachments with a 5 MiB limit and retryable deletion.
- Single-choice quizzes with weighted grading, saved attempts, and version checks.
- PDF certificate issuance for passing attempts, with one certificate per attempt.
- A multi-stage Java 25 Docker build and Compose service. The container runs as a non-root user and the published port is localhost-only.

The feature endpoints were smoke-tested against Supabase. The Docker smoke test also verified Flyway validation, an `UP` health check, and a successful course list request. See the [setup guide](../README.md) and [API reference](api.md).

## What remains

| Owner | Work to build | Integration point |
| --- | --- | --- |
| Zayd | Authentication, roles, user management, and course ownership | Protect the content and Storage routes. Enforce ownership on writes and access to draft material. Enforce learner identity and access to attempts, grades, and certificates. |
| Zayd | Enrollment, progress, and collaboration | Decide how enrollment grants access and how lesson completion and graded attempts update progress. Define the collaboration features and their permissions in Jira. |
| Anas | Integrate content, grading, and certificates with authenticated users | Store the student identity on attempts and issue certificates from the account name. Define how to handle existing anonymous attempts. Keep storage operations behind the same access checks as their lessons. |
| Anas and Zayd | Adaptive learning rules | Agree on what progress and grading events drive recommendations, and define the first recommendation response for the frontend. |
| Abdennour | React frontend | Build the authoring and learning views, integrate auth and enrollment, and wire up content, upload, quiz submission, and certificate download. Coordinate the development proxy or allowed origin with backend auth. |
| Anas | Shared staging and public deployment | Add CI and an integration test database, configure deployment secrets and HTTPS, and verify the auth and ownership rules before exposing the API. |

## Integration order

1. Agree on user IDs, roles, course ownership, and enrollment rules. Keep the backend on localhost until those checks are enforced. A course's `PUBLISHED` status currently describes its state and does not control who can read it.
2. Add user identity to attempts and use it to scope grades, progress, and certificates. Today attempts are anonymous and certificate names come from the request. The Storage key is backend-only and can bypass Storage policies, so authorize each attachment operation in the backend.
3. Connect React to the current API and exercise the full learner flow with two separate accounts. Verify that one account cannot read or modify another account's draft content, files, attempts, or certificates.
4. Run integration tests against a dedicated development or staging database before opening a public endpoint. Record migration and smoke-test results in Jira. Redis is planned and can be scoped when the team has a use case.

## Database and testing workflow

- Add schema changes as new Flyway migrations under `backend/src/main/resources/db/migration/`. Coordinate version numbers across feature branches and keep applied migrations intact.
- Put development credentials in `backend/.env` and keep `.env.example` limited to variable names or placeholders.
- Use a dedicated test course for API smoke tests. Check both successful operations and wrong-parent or unauthorized access. Delete test attachments before removing the test course so file cleanup also runs.
- Keep the Storage bucket private. Run the Docker health and course-list checks after changes to connection settings, migrations, the image, or deployment configuration.
