// =====================================================
// ================= USER INTERFACE ====================

import mongoose, { Document } from "mongoose";

export type DiabetesType =
  | "TYPE_1"
  | "TYPE_2"
  | "GESTATIONAL"
  | "PREDIABETES"
  | "NONE";

export type UserRole = "PATIENT" | "DOCTOR" | "NURSE" | "ADMIN" | "SUPER_ADMIN";

// =====================================================
export interface IUserModelType extends Document {
  fullName: string;
  phone: string;
  email?: string;
  password?: string;
  role: UserRole;
  branchId?: mongoose.Types.ObjectId;
  age: number;
  // Hospital & Patient Specific Fields
  mrn?: string; // Medical Record Number / UHID
  gender?: "MALE" | "FEMALE" | "OTHER";
  dateOfBirth?: Date;
  bloodGroup?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  diabetesType?: DiabetesType;
  assignedDoctorId?: mongoose.Types.ObjectId;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

// =====================================================
// ============== AUTH REQUEST PAYLOAD =================
// =====================================================
export interface AuthUserPayload {
  id: string;
  role: UserRole;
  branchId?: string;
}
