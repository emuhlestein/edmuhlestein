-- Tables the progress tracker needs. Safe to run on a live database and safe
-- to run twice: it never drops anything (unlike 1.1.sql).
BEGIN;

-- An early version of calendar_colors had no tracker_id. Keep its rows under
-- another name rather than dropping them.
DO $$
BEGIN
  IF to_regclass('calendar_colors') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM pg_attribute
    WHERE attrelid = to_regclass('calendar_colors')
      AND attname = 'tracker_id' AND NOT attisdropped
  ) THEN
    ALTER TABLE calendar_colors RENAME TO calendar_colors_old;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS progress_colors (
  id       SERIAL PRIMARY KEY,
  user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  color    TEXT NOT NULL,
  CONSTRAINT progress_colors_user_color_unique UNIQUE (user_id, color)
);

CREATE TABLE IF NOT EXISTS progress_tracker (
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

CREATE TABLE IF NOT EXISTS calendar_colors (
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tracker_id  INTEGER NOT NULL REFERENCES progress_tracker(id) ON DELETE CASCADE,
  day         DATE NOT NULL,
  color       VARCHAR(7) NOT NULL,
  CONSTRAINT calendar_colors_user_tracker_day_pkey PRIMARY KEY (user_id, tracker_id, day)
);

COMMIT;
