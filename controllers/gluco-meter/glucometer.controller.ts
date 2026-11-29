import { Response } from "express";
import { z } from "zod";
import glucometerModel from "../../models/glucometer/glucometerModel";
import { asyncHandler, successResponse } from "../../handler/asyncHandler";
import { controllerHandleError } from "../../errors/controllerErrorHandler";
import type { AuthenticatedRequest } from "../../types/global.types";


// Zod schema for validating incoming glucometer readings
const createGlucometerSchema = z.object({
  glucoseValue: z.coerce
    .number()
    .min(10, "Glucose value must be at least 10 mg/dL")
    .max(1000, "Glucose value cannot exceed 1000 mg/dL"),
  date: z.string().min(1, "Reading date is required"),
  time: z.string().min(1, "Reading time is required"),
  period: z
    .string()
    .min(1, "Reading period (e.g., Fasting, Post-Meal) is required"),
  notes: z.string().optional(),
  patientId: z.string().optional(), // Optional: Used if a Doctor/Nurse logs for a patient
});

// =====================================================
// ========== CREATE NEW GLUCOMETER READING ============
// =====================================================
export const createNewGlucometerReading = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // 1. Validate request body
      const parsed = createGlucometerSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const { glucoseValue, date, time, period, notes, patientId } =
        parsed.data;

      // 2. Determine target userId (Patient logging for self vs Staff logging for patient)
      const loggedInUser = req.user;
      if (!loggedInUser?.id) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized access",
        });
      }

      const isHospitalStaff = [
        "DOCTOR",
        "NURSE",
        "ADMIN",
        "SUPER_ADMIN",
      ].includes(loggedInUser.role);
      const targetUserId =
        isHospitalStaff && patientId ? patientId : loggedInUser.id;

      // 3. Parse readingDate
      const parsedReadingDate = new Date(date);
      if (isNaN(parsedReadingDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format provided",
        });
      }

      // 4. Save reading in MongoDB
      const newReading = await glucometerModel.create({
        userId: targetUserId,
        glucoseValue,
        readingDate: parsedReadingDate,
        readingTime: time,
        period,
        notes: notes || "",
      });

      // return res.status(201).json({
      //   success: true,
      //   message: "Glucometer reading recorded successfully",
      //   data: newReading,
      // });
      return successResponse(
        res,
        newReading,
        "Glucometer reading recorded successfully",
      );
    } catch (error: any) {
      console.error("Error in createNewGlucometerReading:", error);
      return controllerHandleError(error, res);
      // return res.status(500).json({
      //   success: false,
      //   message: error.message || "Internal server error",
      // });
    }
  },
);

// =====================================================
// ========== GET USER GLUCOMETER READINGS =============
// =====================================================
export const getMyGlucometerReadings = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const userId = req.user?.id;

    const readings = await glucometerModel
      .find({ userId })
      .sort({ readingDate: -1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: readings,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch readings",
    });
  }
};
