import { Router } from "express";

import { authMe, userLogin, userLogout, userRegister } from "../controllers/auth.controller.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { userLoginValidator, userRegisterValidator } from "../validators/auth.validator.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

export const authRoute = Router();

authRoute.get("/me", authMiddleware, authMe);
authRoute.post("/register", validateBody(userRegisterValidator), userRegister);
authRoute.post("/login", validateBody(userLoginValidator), userLogin);
authRoute.delete("/logout", userLogout);