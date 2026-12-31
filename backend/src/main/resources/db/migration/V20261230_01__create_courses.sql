CREATE TABLE opencampus.courses (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_course_status
        CHECK (status IN ('DRAFT', 'PUBLISHED'))
);

ALTER TABLE opencampus.courses ENABLE ROW LEVEL SECURITY;