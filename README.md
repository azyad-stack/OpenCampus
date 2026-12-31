# OpenCampus

OpenCampus is an adaptive e-learning project. This branch contains the Java 25 Spring Boot backend for course content, lesson attachments, quiz grading, and PDF certificates. PostgreSQL and file storage are hosted on Supabase.

- [Backend API reference](docs/api.md) covers routes, request bodies, and the quiz-to-certificate flow.
- [Team handover and remaining work](docs/handover.md) covers ownership, integration order, and what needs to be built before public deployment.

## Run the backend with Docker

Use Docker with Linux containers and Docker Compose 2.30 or newer. In a fresh checkout, copy the template from the repository root and fill in `backend/.env`.

```powershell
Copy-Item backend/.env.example backend/.env
```

| Variable | Value |
| --- | --- |
| `DB_URL` | Supabase session pooler JDBC URL, starting with `jdbc:postgresql://` and using `sslmode=require` |
| `DB_USER`, `DB_PASSWORD` | Supabase database credentials |
| `SUPABASE_URL`, `SUPABASE_STORAGE_KEY` | Supabase API URL and server-side key for lesson attachments |

Write each setting as `KEY=value` on its own line, with unquoted values. Share credentials through the team's approved private channel. Git ignores `backend/.env`, and Compose passes its values to the container at runtime. Omit the Storage settings if you only need the database-backed features. File upload and download require both Storage settings.

```powershell
docker compose up --build --wait
docker compose ps
(Invoke-RestMethod http://127.0.0.1:8080/actuator/health).status
(Invoke-WebRequest http://127.0.0.1:8080/api/courses).StatusCode
```

Expect `UP` for health and `200` for the course list. Flyway validates and applies migrations to the configured Supabase database at startup. The port is published on localhost while the API is unauthenticated.

If port 8080 is occupied, set `$env:OPENCAMPUS_HOST_PORT = '18080'` before starting Compose and use port 18080 in the checks. Use `docker compose config --quiet` to validate the Compose file without printing credential values.

```powershell
docker compose down
```

This stops the local container. Supabase continues to host the database and uploaded files.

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
