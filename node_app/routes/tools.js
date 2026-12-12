import { Router } from "express";
import { pool } from "../db.js";
import { showProgressHome, showTracker } from "../controllers/toolsController.js";

export const toolsRouter = Router();

// home page – list + create form
toolsRouter.get("/progress", showProgressHome);

// create a new tracker
toolsRouter.post("/progress", async (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: "not logged in" });

  const { name, color1_label, color2_label, color3_label, color4_label, color5_label } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO progress_tracker
       (user_id, name, color1_label, color2_label, color3_label, color4_label, color5_label)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [userId, name, color1_label, color2_label, color3_label, color4_label, color5_label]
  );
  res.json({ id: rows[0].id });
});

// calendar view for one tracker
toolsRouter.get("/progress/:id", showTracker);

// year data (scoped to tracker)
toolsRouter.get("/progress/:id/year/:year", async (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: "not logged in" });

  const trackerId = Number(req.params.id);
  const year = Number(req.params.year);

  const { rows } = await pool.query(
    `SELECT to_char(day, 'YYYY-MM-DD') AS day, color
     FROM calendar_colors
     WHERE user_id = $1 AND tracker_id = $2
       AND day >= $3 AND day < $4
     ORDER BY day`,
    [userId, trackerId, `${year}-01-01`, `${year + 1}-01-01`]
  );
  res.json(rows);
});

// save a color (scoped to tracker)
toolsRouter.post("/progress/:id", async (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: "not logged in" });

  const trackerId = Number(req.params.id);
  const { day, color } = req.body;

  await pool.query(
    `INSERT INTO calendar_colors (user_id, tracker_id, day, color)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, tracker_id, day)
     DO UPDATE SET color = EXCLUDED.color`,
    [userId, trackerId, day, color]
  );
  res.json({ ok: true });
});