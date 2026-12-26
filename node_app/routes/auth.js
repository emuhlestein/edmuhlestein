import { Router } from "express";
import {
  loginPage,
  loginPost,
  registerPage,
  registerPost,
  logout,
} from "../controllers/authController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authRouter = Router();

authRouter.get("/login", loginPage);
authRouter.post("/login", asyncHandler(loginPost));
authRouter.get("/logout", logout);
authRouter.get("/register", registerPage);
authRouter.post("/register", asyncHandler(registerPost));