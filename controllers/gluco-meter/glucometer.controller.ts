import { Response } from "express";
import { z } from "zod";
import glucometerModel from "../../models/glucometer/glucometerModel.js";
import { asyncHandler, successResponse } from "../../handler/asyncHandler.js";
import { controllerHandleError } from "../../errors/controllerErrorHandler.js";
import type { AuthenticatedRequest } from "../../types/global.types.js";
import { resolveTimeZone, zonedToUtc } from "../../utils/date/dateFormatter.js";
import { formatGlucoseReading } from "./glucometer.formatter.js";
import mongoose from "mongoose";

// Zod schema for validating incoming glucometer readings
const createGlucometerSchema = z.object({
  glucoseValue: z.coerce.number().min(10).max(1000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  time: z.string().min(1, "Reading time is required"),
  period: z.string().min(1, "Reading period is required"),
  notes: z.string().optional(),
  patientId: z.string().optional(),
  timeZone: z.string().optional(),
});

const normalizeTime = (t: string): string | null => {
  const m = /^(\d{1,2}):(\d{2})\s*([AaPp][Mm])?$/.exec(t.trim());
  if (!m) return null;
  let h = Number(m[1]);
  const ap = m[3]?.toUpperCase();
  if (ap) {
    if (h < 1 || h > 12) return null;
    if (ap === "PM" && h !== 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
  }
  if (h > 23) return null;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};

// =====================================================
// ========== CREATE NEW GLUCOMETER READING ============
// =====================================================
export const createNewGlucometerReading = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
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
      const timeZone = resolveTimeZone(
        parsed.data.timeZone ?? req.query.timeZone,
      );

      const loggedInUser = req.user;
      if (!loggedInUser?.id) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized access" });
      }

      const isStaff = ["DOCTOR", "NURSE", "ADMIN", "SUPER_ADMIN"].includes(
        loggedInUser.role,
      );
      const targetUserId = isStaff && patientId ? patientId : loggedInUser.id;

      if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid patientId" });
      }

      const readingDate = new Date(`${date}T00:00:00.000Z`);
      const normalized = normalizeTime(time);
      const readingTime = normalized
        ? zonedToUtc(date, normalized, timeZone)
        : null;

      if (isNaN(readingDate.getTime()) || !readingTime) {
        return res.status(400).json({
          success: false,
          message: "Invalid date or time (use YYYY-MM-DD and HH:mm)",
        });
      }

      const newReading = await glucometerModel.create({
        userId: targetUserId,
        glucoseValue,
        readingDate,
        readingTime,
        period,
        notes: notes || "",
      });

      return successResponse(
        res,
        formatGlucoseReading(newReading.toObject(), timeZone),
        "Glucometer reading recorded successfully",
      );
    } catch (error: any) {
      console.error("Error in createNewGlucometerReading:", error);
      return controllerHandleError(error, res);
    }
  },
);

// =====================================================
// ========== GET USER GLUCOMETER READINGS =============
// =====================================================
export const getMyGlucometerReadings = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      const timeZone = resolveTimeZone(req.query.timeZone);

      const readings = await glucometerModel
        .find({ userId })
        .sort({ readingDate: -1, readingTime: -1 })
        .lean();

      return successResponse(
        res,
        readings.map((r) => formatGlucoseReading(r, timeZone)),
        "Glucometer readings fetched successfully",
      );
    } catch (error: any) {
      console.error("Get glucometer readings error:", error);
      return controllerHandleError(error, res);
    }
  },
);
