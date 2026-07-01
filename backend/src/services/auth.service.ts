import mongoose from "mongoose";
import type { UserDocument } from "../models/user.model";
import {
  loginSchemaType,
  RegisterSchemaType,
} from "../validators/auth.validator";
import UserModel from "../models/user.model";
import ReportSettingModel, {
  ReportFrequencyEnum,
} from "../models/report-setting.model";
import {
  UnauthorizedException,
  NotFoundException,
} from "../utils/app-error";
import { calulateNextReportDate } from "../utils/helper";
import { signJwtToken } from "../utils/jwt";

// ---------------------------------------
// REGISTER SERVICE
// ---------------------------------------
export const registerService = async (body: RegisterSchemaType) => {
  const { email } = body;
  const session = await mongoose.startSession();

  try {
    let safeUser: Omit<UserDocument, "password"> | null = null;
    let token = "";

    await session.withTransaction(async () => {
      const existingUser = await UserModel.findOne({ email }).session(session);
      if (existingUser) {
        throw new UnauthorizedException("User already exists with this email");
      }

      const newUser = new UserModel(body);
      await newUser.save({ session });

      const reportSetting = new ReportSettingModel({
        userId: newUser._id,
        frequency: ReportFrequencyEnum.MONTHLY,
        isEnabled: true,
        lastSentDate: null,
        nextReportDate: calulateNextReportDate(),
      });

      await reportSetting.save({ session });

      const signed = signJwtToken({ userId: newUser.id });
      token = signed.token;
      safeUser = newUser.omitPassword();
    });

    return { user: safeUser, token };
  } finally {
    await session.endSession();
  }
};

// ---------------------------------------
// LOGIN SERVICE
// ---------------------------------------
export const loginService = async (body: loginSchemaType) => {
  const { email, password } = body;

  const user = await UserModel.findOne({ email }).select("+password");
  if (!user) throw new NotFoundException("Email/password not found");

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) throw new NotFoundException("Email/password not found");

  const { token, expiresAt } = signJwtToken({ userId: user.id });

  return {
    user: user.omitPassword(),
    token,
    expiresAt,
  };
};

// ---------------------------------------
// ME SERVICE
// ---------------------------------------
export const meService = async (userId: string) => {
  const user = await UserModel.findById(userId);
  if (!user) throw new NotFoundException("User not found");
  return user.omitPassword();
};
