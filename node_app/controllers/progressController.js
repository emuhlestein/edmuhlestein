import { pool } from "../db.js";
import { isLoggedIn } from "../utils/auth.js";

const MAX_ID = 2147483647; // Postgres INTEGER

// Returns the id as a number, or null if it can't be a tracker id.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_ID ? id : null;
}

export async function showProgress(req, res) {
  res.render("progress.html", {
    title: "Progress",
    current_user: req.user || null,
    isLoggedIn: isLoggedIn(req)
  });
}

export async function createTracker(req, res) {
  const userId = req.session.userId;
  const { name, color1_label, color2_label, color3_label, color4_label } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO progress_tracker
         (user_id, name, color1_label, color2_label, color3_label, color4_label)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [userId, name, color1_label, color2_label, color3_label, color4_label]
    );
    return res.redirect(`/tools/progress/${rows[0].id}`);
  } catch (err) {
    if (err.code === "23505") {          // unique_violation
      // re-fetch the list so the page still shows existing trackers
      const { rows: trackers } = await pool.query(
        `SELECT id, name FROM progress_tracker WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId]
      );
      return res.status(409).render("progress.html", {
        trackers,
        tracker: null,
        error: `A tracker named “${name}” already exists.`
      });
    }
    console.error(err);
    res.status(500).send("Server error");
  }
}

export async function showTracker(req, res) {
  const userId = req.session.userId;
  const id = parseId(req.params.id);
  if (!id) return res.status(404).send("Not found");

  const current = await pool.query(
    `SELECT id, name, color1_label, color2_label, color3_label, color4_label
     FROM progress_tracker
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  if (current.rows.length === 0) {
    return res.status(404).send("Not found");
  }

  const all = await pool.query(
    `SELECT id, name
     FROM progress_tracker
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  res.render("progress.html", {
    tracker: current.rows[0],
    trackers: all.rows
  });
}

export async function getYearData(req, res) {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: "not logged in" });

  const trackerId = parseId(req.params.id);
  if (!trackerId) return res.status(404).json({ error: "not found" });
  const year = Number(req.params.year);
  if (!Number.isInteger(year) || year < 1000 || year > 9998) {
    return res.status(400).json({ error: "invalid year" });
  }

  const { rows } = await pool.query(
    `SELECT to_char(day, 'YYYY-MM-DD') AS day, color
     FROM calendar_colors
     WHERE user_id = $1 AND tracker_id = $2
       AND day >= $3 AND day < $4
     ORDER BY day`,
    [userId, trackerId, `${year}-01-01`, `${year + 1}-01-01`]
  );
  res.json(rows);
}

export async function saveColor(req, res) {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: "not logged in" });

  const trackerId = parseId(req.params.id);
  if (!trackerId) return res.status(404).json({ error: "not found" });
  const { day, color } = req.body;

  await pool.query(
    `INSERT INTO calendar_colors (user_id, tracker_id, day, color)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, tracker_id, day)
     DO UPDATE SET color = EXCLUDED.color`,
    [userId, trackerId, day, color]
  );
  res.json({ ok: true });
}