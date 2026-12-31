CREATE TABLE opencampus.quizzes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_id BIGINT NOT NULL REFERENCES opencampus.lessons (id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    passing_percent INTEGER NOT NULL CHECK (passing_percent BETWEEN 0 AND 100),
    definition JSONB NOT NULL,
    version BIGINT NOT NULL DEFAULT 0 CHECK (version >= 0)
);

CREATE INDEX quizzes_lesson_id_idx ON opencampus.quizzes (lesson_id, id);

CREATE TABLE opencampus.quiz_attempts (
    id UUID PRIMARY KEY,
    quiz_id BIGINT NOT NULL REFERENCES opencampus.quizzes (id) ON DELETE CASCADE,
    quiz_version BIGINT NOT NULL CHECK (quiz_version >= 0),
    earned_points INTEGER NOT NULL CHECK (earned_points >= 0),
    possible_points INTEGER NOT NULL CHECK (possible_points > 0 AND earned_points <= possible_points),
    passing_percent INTEGER NOT NULL CHECK (passing_percent BETWEEN 0 AND 100),
    submitted_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX quiz_attempts_quiz_id_idx ON opencampus.quiz_attempts (quiz_id);

ALTER TABLE opencampus.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE opencampus.quiz_attempts ENABLE ROW LEVEL SECURITY;
