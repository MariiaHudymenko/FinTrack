import { Request, Response } from "express";
import { HTTPSTATUS } from "../config/http.config";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import { registerService, loginService, meService } from "../services/auth.service";

export const registerController = asyncHandler(async (req: Request, res: Response) => {
  const body = registerSchema.parse(req.body);
  const { user, token } = await registerService(body);

  return res.status(HTTPSTATUS.CREATED).json({
    message: "User registered successfully",
    user,
    token,
  });
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const body = loginSchema.parse(req.body);
  const { user, token, expiresAt } = await loginService(body);

  return res.status(HTTPSTATUS.OK).json({
    message: "User logged in successfully",
    user,
    token,
    expiresAt,
  });
});

export const meController = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req.user as any)?._id || (req.user as any)?.id;

  if (!userId) {
    return res.status(HTTPSTATUS.UNAUTHORIZED).json({
      message: "User not authenticated",
    });
  }

  const user = await meService(userId);

  return res.status(HTTPSTATUS.OK).json({
    message: "Profile fetched successfully",
    user,
  });
});
