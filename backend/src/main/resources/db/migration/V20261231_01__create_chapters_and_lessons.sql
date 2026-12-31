CREATE TABLE opencampus.chapters (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES opencampus.courses (id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    position INTEGER NOT NULL CHECK (position > 0)
);

CREATE INDEX chapters_course_position_idx ON opencampus.chapters (course_id, position, id);

CREATE TABLE opencampus.lessons (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    chapter_id BIGINT NOT NULL REFERENCES opencampus.chapters (id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    position INTEGER NOT NULL CHECK (position > 0)
);

CREATE INDEX lessons_chapter_position_idx ON opencampus.lessons (chapter_id, position, id);

ALTER TABLE opencampus.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE opencampus.lessons ENABLE ROW LEVEL SECURITY;
