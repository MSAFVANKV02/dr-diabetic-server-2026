import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { AuthUserPayload, UserRole } from "../models/auth/type.js";
import { UsersModel } from "../models/auth/userModel.js";
import type { AuthenticatedRequest } from "../types/global.types.js";

// =====================================================
// ================= VERIFY TOKEN ======================
// =====================================================
export const verifyToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    const token =
      req.cookies?.auth_token ||
      (authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : undefined);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access: No token provided",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not configured in environment variables");
    }

    const decoded = jwt.verify(token, secret) as AuthUserPayload;

    // console.log(decoded, "decoded");

    if (!decoded?.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
      return res.status(401).json({
        success: false,
        message: "Invalid token user",
      });
    }

    const user = await UsersModel.findById(decoded.id).select(
      "_id role branchId isActive",
    );

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or account deactivated",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      branchId: user.branchId?.toString(),
    };

    next();
  } catch (error: any) {
    console.error("verifyToken error:", error.name, error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// =====================================================
// ============== ROLE-BASED MIDDLEWARE ================
// =====================================================
export const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not have permission to perform this action",
      });
    }
    next();
  };
};
