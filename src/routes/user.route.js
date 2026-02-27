import { Router } from "express";
import { resetPassword } from "../controllers/user.controller.js";
export const userRoute = Router();

userRoute.post("/:uId", resetPassword);