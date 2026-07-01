import mongoose, { Schema, Document } from "mongoose";

// Як часто відправляти звіти
export enum ReportFrequencyEnum {
  MONTHLY = "MONTHLY",
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  YEARLY = "YEARLY"
}

// Типізація документа у MongoDB
export interface ReportSettingDocument extends Document {
  userId: mongoose.Types.ObjectId;
  frequency: keyof typeof ReportFrequencyEnum;
  isEnabled: boolean;

  nextReportDate?: Date;
  lastSentDate?: Date;

  createdAt: Date;
  updatedAt: Date;
}

// Схема Mongoose
const reportSettingSchema = new Schema<ReportSettingDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    frequency: {
      type: String,
      enum: Object.values(ReportFrequencyEnum),
      default: ReportFrequencyEnum.MONTHLY,
    },

    isEnabled: {
      type: Boolean,
      default: false,
    },

    nextReportDate: {
      type: Date,
    },

    lastSentDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Модель
const ReportSettingModel = mongoose.model<ReportSettingDocument>(
  "ReportSetting",
  reportSettingSchema
);

export default ReportSettingModel;
