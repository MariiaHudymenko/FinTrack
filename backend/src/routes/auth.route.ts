import { Router } from "express";
import { registerController, loginController, meController } from "../controllers/auth.controller";
import { passportAuthenticateJwt } from "../config/passport.config";

const authRoutes = Router();

authRoutes.post("/register", registerController);
authRoutes.post("/login", loginController);
authRoutes.get("/me", passportAuthenticateJwt, meController);

export default authRoutes;
