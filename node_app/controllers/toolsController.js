import { pool } from "../db.js";

export async function showProgressHome(req, res) {
  const userId = req.session.userId;
  if (!userId) return res.redirect("/login");

  const { rows } = await pool.query(
    `SELECT id, name, created_at
     FROM progress_tracker
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  res.render("progress-home", { title: "Progress Trackers", trackers: rows });
}

export async function showTracker(req, res) {
  const userId = req.session.userId;
  if (!userId) return res.redirect("/login");

  const trackerId = Number(req.params.id);
  const { rows } = await pool.query(
    `SELECT * FROM progress_tracker WHERE id = $1 AND user_id = $2`,
    [trackerId, userId]
  );
  if (!rows.length) return res.status(404).send("Not found");

  res.render("tools/progress-calendar", {
    title: rows[0].name,
    tracker: rows[0]
  });
}