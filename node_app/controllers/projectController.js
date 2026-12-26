import { isLoggedIn } from "../utils/auth.js";

export function showProject(req, res) {
  res.render("project.html", {
    title: "Project",
    current_user: req.user || null,
    isLoggedIn: isLoggedIn(req)
  });
}

export async function createTracker(req, res) {
  if (!req.session.userId) {
    return res.status(401).redirect("/auth/login");
  }

  const { name, color_id1, color_id2, color_id3, color_id4 } = req.body;
  const userId = req.session.userId;

  if (!name || !name.trim()) {
    return res.status(400).render("project.html", {
      title: "Project",
      current_user: req.user || null,
      isLoggedIn: true,
      error: "Tracker name is required."
    });
  }

  try {
    // Replace this with your actual DB insert
    // Example with a helper or raw query:
    await db.query(
      `INSERT INTO progress_tracker
         (user_id, name, color_id1, color_id2, color_id3, color_id4)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        name.trim(),
        color_id1 || null,
        color_id2 || null,
        color_id3 || null,
        color_id4 || null
      ]
    );

    res.redirect("/project");   // or wherever you want to go after success
  } catch (err) {
    // Unique violation (user already has a tracker with that name)
    if (err.code === "23505") {
      return res.status(400).render("project.html", {
        title: "Project",
        current_user: req.user || null,
        isLoggedIn: true,
        error: "You already have a tracker with that name."
      });
    }

    console.error(err);
    res.status(500).render("project.html", {
      title: "Project",
      current_user: req.user || null,
      isLoggedIn: true,
      error: "Could not create tracker."
    });
  }
}