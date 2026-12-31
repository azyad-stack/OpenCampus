CREATE TABLE opencampus.accounts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE CHECK (email = lower(email)),
    name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'INSTRUCTOR', 'ADMIN'))
);

ALTER TABLE opencampus.accounts ENABLE ROW LEVEL SECURITY;

ALTER TABLE opencampus.courses
    ADD COLUMN owner_id BIGINT REFERENCES opencampus.accounts(id) ON DELETE RESTRICT;
CREATE INDEX courses_owner_id_idx ON opencampus.courses(owner_id);

ALTER TABLE opencampus.quiz_attempts
    ADD COLUMN student_id BIGINT REFERENCES opencampus.accounts(id) ON DELETE RESTRICT;
-- Preserve legacy rows while requiring an account on every new attempt.
ALTER TABLE opencampus.quiz_attempts ADD CONSTRAINT quiz_attempts_student_required
    CHECK (student_id IS NOT NULL) NOT VALID;
CREATE INDEX quiz_attempts_student_id_idx ON opencampus.quiz_attempts(student_id);
