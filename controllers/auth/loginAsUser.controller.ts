import { Response } from "express";
import bcrypt from "bcrypt";
import { asyncHandler, successResponse } from "../../handler/asyncHandler.js";
import type { AuthenticatedRequest } from "../../types/global.types.js";
import { validateFields } from "../../utils/validation.utils.js";
import UsersModel from "../../models/auth/userModel.js";
import { controllerHandleError } from "../../errors/controllerErrorHandler.js";
import { generateToken } from "../../utils/generateToken.js";

// ===================================================
// ============ LOGIN AS USER HERE ====================
// ===================================================

export const loginAsUserController = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { emailOrPhone, password } = req.body;

      // Convert email/phone into string safely
      const identifier = String(emailOrPhone ?? "").trim();

      // Validation
      const validation = validateFields([
        {
          field: "Email or mobile number",
          value: identifier,
          required: true,
        },
        {
          field: "Password",
          value: password,
          required: true,
        },
      ]);

      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validation.errors,
        });
      }

      // Find user by email OR phone
      const user = await UsersModel.findOne({
        $or: [{ email: identifier.toLowerCase() }, { phone: identifier }],
      }).select("+password");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email/mobile number or password",
        });
      }

      // Check account status
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account is inactive. Please contact support.",
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(
        password,
        user.password as string,
      );

      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid email/mobile number or password",
        });
      }

      // Remove password before sending response
      const userData = user.toObject();
      delete userData.password;
      // =====================================================
      // ================= CREATE JWT TOKEN ==================
      // =====================================================

      const token = await generateToken({
        id: user._id,
        role: user.role,
      });

      // =====================================================
      // ================= SET COOKIE ========================
      // =====================================================

      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      return successResponse(res, userData, "Login successful");
    } catch (error) {
      return controllerHandleError(error, res);
    }
  },
);


// ====================================================
// ============ LOGOUT CONTROLLER =====================
// ====================================================

export const logoutController = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      res.clearCookie("auth_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });

      return successResponse(res, null, "Logout successful");
    } catch (error) {
      return controllerHandleError(error, res);
    }
  },
);
