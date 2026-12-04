DROP TABLE IF EXISTS calendar_colors;

CREATE TABLE calendar_colors (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day     DATE NOT NULL,
    color   VARCHAR(7) NOT NULL,
    PRIMARY KEY (user_id, day)
);