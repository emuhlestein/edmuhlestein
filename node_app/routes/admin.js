import { Router } from "express";
import { showAdmin } from "../controllers/adminController.js";
import { pool } from "../db.js";

export const adminRouter = Router();

adminRouter.get("/", showAdmin);
