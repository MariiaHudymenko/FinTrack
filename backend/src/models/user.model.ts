import { Document, Schema, model } from "mongoose";
import { hashValue, compareValue } from "../utils/bcrypt";

// Тип для документа користувача
export interface UserDocument extends Document {
  name: string;
  email: string;
  password: string;
  profilePicture: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Методи документа
  comparePassword(password: string): Promise<boolean>;
  omitPassword(): Omit<UserDocument, "password">;
}


const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    
    profilePicture: {
      type: String,
      default: null,
    },

    password: {
      type: String,
      required: true,
      select: false, 
    },

    
  },
  { timestamps: true }
);


userSchema.pre("save", async function (next) {
  if (this.isModified("password") && this.password) {
    this.password = await hashValue(this.password);
  }
  next();
});


userSchema.methods.omitPassword = function () {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};


userSchema.methods.comparePassword = async function (password: string) {
  if (!this.password) return false;

  return await compareValue(password, this.password);
};


const UserModel = model<UserDocument>("User", userSchema);
export default UserModel;
