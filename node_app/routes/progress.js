import { Router } from "express";
import {
  showProgress,
  createTracker,
  showTracker,
  getYearData,
  saveColor
} from "../controllers/progressController.js";

export const progressRouter = Router();

// GET /tools/progress
progressRouter.get("/", showProgress);

// POST /tools/progress/tracker
progressRouter.post("/", createTracker);

// GET /tools/progress/:id
progressRouter.get("/:id", showTracker);

// GET /tools/progress/:id/year/:year
progressRouter.get("/:id/year/:year", getYearData);

// POST /tools/progress/:id
progressRouter.post("/:id", saveColor);