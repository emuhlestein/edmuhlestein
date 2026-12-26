import express from "express";
import session from "express-session";
import nunjucks from "nunjucks";
import { RedisStore } from "connect-redis";
import { createClient } from "redis";
import { settings } from "./settings.js";
import { indexRouter } from "./routes/index.js";
import { healthRouter } from "./routes/health.js";
import { therapistsRouter } from "./routes/therapists.js";
import { studyRouter } from "./routes/study.js";
import { aboutRouter } from "./routes/about.js";
import { projectRouter } from "./routes/project.js";
import { gameRouter } from "./routes/game.js";
import { authRouter } from "./routes/auth.js";
import { settingsRouter } from "./routes/settings.js";
import { adminRouter } from "./routes/admin.js";
import { progressRouter } from "./routes/progress.js";

const app = express();
const port = Number(process.env.PORT || 8000);
const isProduction = settings.nodeEnv === "production";

nunjucks.configure("views", {
  autoescape: true,
  express: app,
  noCache: !isProduction,
});

const secret = settings.secretKey;
if (isProduction && !secret) {
  throw new Error("SESSION_SECRET (or settings.secretKey) must be set in production");
}

const redisClient = createClient({
  url: settings.redisUrl
});

redisClient.connect().catch((err) => {
  console.error("Redis connection failed:", err);
  process.exit(1);   // fail fast if Redis is requiredr
});

// Middleware
app.set("trust proxy", 1);   // trust the first proxy (nginx)

app.use(session({
  name: "sid",
  store: new RedisStore({ client: redisClient }),  // uses the client
  secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: isProduction,   // only send over HTTPS
    httpOnly: true,         // JavaScript cannot read it-for XSS
    sameSite: "lax"         // limited cross-site sending
  }
}));
app.use(express.json());                          // parses JSON bodies
app.use(express.urlencoded({ extended: true }));  // parses form bodies
app.set("view engine", "html"); // don't need to include .html when calling res.render(). html is the expect extension
app.use(express.static("public"));

// Routes
app.use("/", indexRouter);
app.use("/", healthRouter);
app.use("/therapists", therapistsRouter);
app.use("/study", studyRouter);
app.use("/about", aboutRouter);
app.use("/project", projectRouter);
app.use("/game", gameRouter);
app.use("/auth", authRouter);
app.use("/settings", settingsRouter);
app.use("/admin", adminRouter);
app.use("/tools/progress", progressRouter);

// Must come last. Logs the error and answers 500 instead of leaking details.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).send(err.status && err.status < 500 ? "Bad request" : "Server error");
});

app.listen(port, "0.0.0.0", () => {
  console.log(`listening on ${port}`);
});