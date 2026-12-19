import { Router } from "express";
import { showProject } from "../controllers/projectController.js";
import { createTracker } from "../controllers/projectController.js";

export const projectRouter = Router();

projectRouter.get("/", showProject);
projectRouter.post("/project/tracker", createTracker);