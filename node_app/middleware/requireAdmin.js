// Allow the request only for a logged-in user whose role is "admin".
export function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/auth/login");
  }
  if (req.session.role !== "admin") {
    return res.status(403).send("Forbidden");
  }
  next();
}
