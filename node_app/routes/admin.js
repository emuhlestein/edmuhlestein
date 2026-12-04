import { Router } from "express";
import { showAdmin } from "../controllers/adminController.js";
import { pool } from "../db.js";

export const adminRouter = Router();

adminRouter.get("/", showAdmin);

adminRouter.post("/calendar", async (req, res) => {
  const userId = req.session.userId;
	if(!userId) {
		return res.status(401).json({ error: "not logged in" });
	}
  const { day, color } = req.body;

  await pool.query(
    `INSERT INTO calendar_colors (user_id, day, color)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, day)
     DO UPDATE SET color = EXCLUDED.color`,
    [userId, day, color]
  );

  res.json({ ok: true });
});

adminRouter.get("/calendar/year/:year", async (req, res) => {
	console.log("session:", req.session);
  console.log("userId:", req.session?.userId);
  const year = Number(req.params.year);
  const userId = req.session.userId;

  if (!userId) {
    return res.status(401).json({ error: "not logged in" });
  }

  const { rows } = await pool.query(
    `SELECT to_char(day, 'YYYY-MM-DD') AS day, color
     FROM calendar_colors
     WHERE user_id = $1
       AND day >= $2
       AND day < $3
     ORDER BY day`,
    [userId, `${year}-01-01`, `${year + 1}-01-01`]
  );

  res.json(rows);
});