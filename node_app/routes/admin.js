import { Router } from "express";
import { showAdmin } from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

export const adminRouter = Router();

adminRouter.get("/", requireAdmin, showAdmin);
