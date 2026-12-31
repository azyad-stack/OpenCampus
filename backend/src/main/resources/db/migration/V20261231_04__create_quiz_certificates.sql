ALTER TABLE opencampus.quiz_attempts ADD COLUMN quiz_title VARCHAR(200);

UPDATE opencampus.quiz_attempts AS attempt
SET quiz_title = quiz.title
FROM opencampus.quizzes AS quiz
WHERE attempt.quiz_id = quiz.id;

CREATE TABLE opencampus.quiz_certificates (
    id UUID PRIMARY KEY,
    attempt_id UUID NOT NULL UNIQUE REFERENCES opencampus.quiz_attempts (id) ON DELETE CASCADE,
    student_name VARCHAR(120) NOT NULL,
    course_title VARCHAR(200) NOT NULL,
    quiz_title VARCHAR(200) NOT NULL,
    earned_points INTEGER NOT NULL CHECK (earned_points >= 0),
    possible_points INTEGER NOT NULL CHECK (possible_points > 0 AND earned_points <= possible_points),
    percentage NUMERIC(5, 2) NOT NULL CHECK (percentage BETWEEN 0 AND 100),
    issued_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE opencampus.quiz_certificates ENABLE ROW LEVEL SECURITY;
