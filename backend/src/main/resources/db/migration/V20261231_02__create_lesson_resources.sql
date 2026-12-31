CREATE TABLE opencampus.lesson_resources (
    id UUID PRIMARY KEY,
    lesson_id BIGINT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
    status VARCHAR(20) NOT NULL CHECK (status IN ('UPLOADING', 'READY', 'DELETING')),
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT lesson_resources_lesson_fk
        FOREIGN KEY (lesson_id) REFERENCES opencampus.lessons (id)
);

CREATE INDEX lesson_resources_lesson_created_idx
    ON opencampus.lesson_resources (lesson_id, created_at, id);

ALTER TABLE opencampus.lesson_resources ENABLE ROW LEVEL SECURITY;
