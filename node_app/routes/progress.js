import { Router } from "express";
import {
  showProgress,
  createTracker,
  showTracker,
  getYearData,
  saveColor
} from "../controllers/progressController.js";
import { requireLogin } from "../middleware/requireLogin.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const progressRouter = Router();

// GET /tools/progress
progressRouter.get("/", requireLogin, asyncHandler(showProgress));

// POST /tools/progress/tracker
progressRouter.post("/", requireLogin, asyncHandler(createTracker));

// GET /tools/progress/:id
progressRouter.get("/:id", requireLogin, asyncHandler(showTracker));

// GET /tools/progress/:id/year/:year
progressRouter.get("/:id/year/:year", asyncHandler(getYearData));

// POST /tools/progress/:id
progressRouter.post("/:id", asyncHandler(saveColor));