import { Response } from "express";
import { asyncHandler, successResponse } from "../../handler/asyncHandler.js";
import type { AuthenticatedRequest } from "../../types/global.types.js";
import { validateFields } from "../../utils/validation.utils.js";

import bcrypt from "bcrypt";
import UsersModel from "../../models/auth/userModel.js";
import { controllerHandleError } from "../../errors/controllerErrorHandler.js";

// ===================================================
// ============ REGISTER AS USER HERE ================
// ===================================================

export const registerAsUserController = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { email, password, mobileNumber, age, fullname } = req.body;

      const validation = validateFields([
        {
          field: "Full name",
          value: fullname,
          required: true,
        },
        {
          field: "Email",
          value: email,
          required: true,
          validator: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
          validatorMessage: "Please enter a valid email",
        },
        {
          field: "Password",
          value: password,
          required: true,
          validator: (value) => value.length >= 2,
          validatorMessage: "Password must be at least 3 characters",
        },
        {
          field: "Mobile number",
          value: mobileNumber,
          required: true,
        },
        {
          field: "Age",
          value: age,
          required: true,
          validator: (value) => Number(value) >= 1 && Number(value) <= 120,
          validatorMessage: "Age must be between 1 and 120",
        },
      ]);

      //   ==================
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validation.errors,
        });
      }
      //   ================= Check existing user ===========

      const existingUser = await UsersModel.findOne({
        $or: [
          { email: email.toLowerCase().trim() },
          { phone: mobileNumber.trim() },
        ],
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email or mobile number already registered",
        });
      }

      //   ====== hash password =====

      const hashedPassword = await bcrypt.hash(password, 12);

      const newUser = await UsersModel.create({
        fullName: fullname.trim(),
        email: email.toLowerCase().trim(),
        phone: mobileNumber.trim(),
        password: hashedPassword,
        age: Number(age), // ✅ Missing field
        role: "PATIENT",
      });

      return successResponse(res, newUser, "New user has been created");
    } catch (error: any) {
      console.error("Error in Create New User", error);
      return controllerHandleError(error, res);
    }
  },
);
