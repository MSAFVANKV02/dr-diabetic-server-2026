import mongoose, { Schema } from "mongoose";
import { IUserModelType } from "./type.js";

const userSchema = new Schema<IUserModelType>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple patients without email
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false, // Prevents password from leaking in default queries
    },
    role: {
      type: String,
      enum: ["PATIENT", "DOCTOR", "NURSE", "ADMIN", "SUPER_ADMIN"],
      default: "PATIENT",
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: false,
    },

    // --- Hospital / Diabetic Care Specifics ---
    mrn: {
      type: String,
      unique: true,
      sparse: true, // Hospital Medical Record Number (UHID)
      trim: true,
    },
    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
    },
    dateOfBirth: {
      type: Date,
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    diabetesType: {
      type: String,
      enum: ["TYPE_1", "TYPE_2", "GESTATIONAL", "PREDIABETES", "NONE"],
      default: "TYPE_2",
    },
    assignedDoctorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// userSchema.index({ phone: 1 });
// userSchema.index({ mrn: 1 });
userSchema.index({ assignedDoctorId: 1 });

export const UsersModel = mongoose.model<IUserModelType>("User", userSchema);
export default UsersModel;
