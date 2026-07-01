import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import { v2 as cloudinary } from "cloudinary";
import { Env } from "./env.config";

// ---------------- Cloudinary ----------------
cloudinary.config({
  cloud_name: Env.CLOUDINARY_CLOUD_NAME,
  api_key: Env.CLOUDINARY_API_KEY,
  api_secret: Env.CLOUDINARY_API_SECRET,
});

// ---------------- Multer ----------------
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Invalid file type (jpg, jpeg, png, pdf only)"));
    }

    cb(null, true);
  },
});

// ---------------- Upload To Cloudinary ----------------
export const uploadToCloudinary = async (file: Express.Multer.File) => {
  const base64 = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

  const result = await cloudinary.uploader.upload(base64, {
    folder: "uploads",
    resource_type: "auto",
  });

  return result.secure_url;
};
