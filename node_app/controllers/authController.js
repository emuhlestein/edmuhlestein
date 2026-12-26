import { getUserByEmail, createUser, authenticateUser } from "../services/user.js";

export function loginPage(req, res) {
  res.render("login", {
    error: req.query.error || null,
    email: req.query.email || "",
  });
}

export async function loginPost(req, res) {
  const { username, password } = req.body;

  // A missing or malformed field counts as a failed login; bcrypt throws on non-strings.
  const validInput = typeof username === "string" && typeof password === "string";
  const user = validInput ? await authenticateUser(username, password) : null;
  if (!user) {
    return res.status(401).render("login", {
      error: "Incorrect email or password. Please try again.",
      email: username,
    });
  }

  req.session.regenerate((err) => {
    if (err) return res.status(500).send("Session error");

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.role = user.user_role;

    res.redirect("/");
  });
}

export function registerPage(req, res) {
  res.render("register", { error: null, form: {} });
}

export async function registerPost(req, res) {
  const { email, password, confirm_password } = req.body;
  const form = { email, password, confirm_password };

  // Basic checks (replace with a validator library if you prefer)
  if (!email || !password || password.length < 8) {
    return res.status(400).render("register", {
      error: "Email and a password of at least 8 characters are required.",
      form,
    });
  }
  if (password !== confirm_password) {
    return res.status(400).render("register", {
      error: "Passwords do not match.",
      form,
    });
  }

  if (await getUserByEmail(email)) {
    return res.status(400).render("register", {
      error: "Email already registered",
      form,
    });
  }

  let user;
  try {
    user = await createUser({ email, password });
  } catch (err) {
    return res.status(500).render("register", {
      error: "An error occurred during registration. Please try again.",
      form,
    });
  }

  // New session ID after registration, same as login, to prevent session fixation.
  req.session.regenerate((err) => {
    if (err) return res.status(500).send("Session error");

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.role = user.user_role;

    res.redirect("/");
  });
}

export function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error("session destroy failed", err);
      return res.status(500).send("Logout failed");
    }
    res.clearCookie("sid"); // use the actual cookie name if you changed it
    res.redirect("/");
  });
}