import { Response } from "express";
import { asyncHandler, successResponse } from "../../handler/asyncHandler.js";
import type { AuthenticatedRequest } from "../../types/global.types.js";
import UsersModel from "../../models/auth/userModel.js";

// ===================================================
// =========== GET CURRENT LOGGED USER ================
// ===================================================

export const getCurrentUserController = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: User not authenticated",
        });
      }

      const user = await UsersModel.findById(userId).select(
        "-password"
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return successResponse(
        res,
        user,
        "Current user fetched successfully"
      );
    } catch (error: any) {
      console.error("Get current user error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch current user",
      });
    }
  }
);