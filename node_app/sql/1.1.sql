-- drop dependents first
DROP TABLE IF EXISTS progress_tracker_day CASCADE;
DROP TABLE IF EXISTS progress_color_desc CASCADE;
DROP TABLE IF EXISTS progress_tracker CASCADE;
DROP TABLE IF EXISTS progress_colors CASCADE;
DROP TABLE IF EXISTS calendar_colors CASCADE;

CREATE TABLE progress_colors (
  id       SERIAL PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  color    TEXT NOT NULL,
  CONSTRAINT progress_colors_user_color_unique UNIQUE (user_id, color)
);

DROP TABLE IF EXISTS progress_tracker;

CREATE TABLE progress_tracker (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  color1_label  TEXT,
  color2_label  TEXT,
  color3_label  TEXT,
  color4_label  TEXT,
  color_id1     INTEGER REFERENCES progress_colors(id) ON DELETE SET NULL,
  color_id2     INTEGER REFERENCES progress_colors(id) ON DELETE SET NULL,
  color_id3     INTEGER REFERENCES progress_colors(id) ON DELETE SET NULL,
  color_id4     INTEGER REFERENCES progress_colors(id) ON DELETE SET NULL,
  CONSTRAINT progress_tracker_user_name_unique UNIQUE (user_id, name)
);
DROP TABLE IF EXISTS progress_color_desc;

CREATE TABLE progress_color_desc (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id   INTEGER NOT NULL REFERENCES progress_tracker(id) ON DELETE CASCADE,
  color_id   INTEGER NOT NULL REFERENCES progress_colors(id) ON DELETE CASCADE,
  color_desc TEXT NOT NULL,
  CONSTRAINT progress_color_desc_track_color_unique UNIQUE (track_id, color_id)
);

DROP TABLE IF EXISTS progress_tracker_day;

CREATE TABLE progress_tracker_day (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tracker_id INTEGER NOT NULL REFERENCES progress_tracker(id) ON DELETE CASCADE,
  color_id   INTEGER REFERENCES progress_colors(id) ON DELETE SET NULL,
  day        DATE NOT NULL,
  CONSTRAINT progress_tracker_day_unique UNIQUE (tracker_id, day)
);

DROP INDEX IF EXISTS
  idx_progress_colors_user_id,
  idx_progress_tracker_user_id,
  idx_progress_tracker_created_at,
  idx_progress_color_desc_user_id,
  idx_progress_color_desc_track_id,
  idx_progress_color_desc_color_id,
  idx_progress_tracker_day_user_id,
  idx_progress_tracker_day_tracker_id,
  idx_progress_tracker_day_color_id,
  idx_progress_tracker_day_day,
  idx_progress_tracker_day_tracker_day;

-- progress_colors
CREATE INDEX idx_progress_colors_user_id ON progress_colors (user_id);

-- progress_tracker
CREATE INDEX idx_progress_tracker_user_id ON progress_tracker (user_id);
CREATE INDEX idx_progress_tracker_created_at ON progress_tracker (created_at);

-- progress_color_desc
CREATE INDEX idx_progress_color_desc_user_id ON progress_color_desc (user_id);
CREATE INDEX idx_progress_color_desc_track_id ON progress_color_desc (track_id);
CREATE INDEX idx_progress_color_desc_color_id ON progress_color_desc (color_id);

-- progress_tracker_day
CREATE INDEX idx_progress_tracker_day_user_id ON progress_tracker_day (user_id);
CREATE INDEX idx_progress_tracker_day_tracker_id ON progress_tracker_day (tracker_id);
CREATE INDEX idx_progress_tracker_day_color_id ON progress_tracker_day (color_id);
CREATE INDEX idx_progress_tracker_day_day ON progress_tracker_day (day);
CREATE INDEX idx_progress_tracker_day_tracker_day ON progress_tracker_day (tracker_id, day DESC);
