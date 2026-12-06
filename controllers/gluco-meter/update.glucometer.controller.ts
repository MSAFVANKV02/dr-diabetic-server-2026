import z from "zod";
import { asyncHandler, successResponse } from "../../handler/asyncHandler.js";
import { AuthenticatedRequest } from "../../types/global.types.js";
import { Response } from "express";
import mongoose from "mongoose";
import glucometerModel from "../../models/glucometer/glucometerModel.js";
import { formatGlucoseReading, normalizeTime } from "./glucometer.formatter.js";
import { resolveTimeZone, zonedToUtc } from "../../utils/date/dateFormatter.js";
import { controllerHandleError } from "../../errors/controllerErrorHandler.js";

const updateGlucometerSchema = z.object({
  glucoseValue: z.coerce.number().min(10).max(1000).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
  time: z.string().min(1, "Reading time is required").optional(),
  period: z.string().min(1, "Reading period is required").optional(),
  notes: z.string().optional(),
  patientId: z.string().optional(),
  timeZone: z.string().optional(),
});

// =====================================================
// ========== UPDATE GLUCOMETER READING ================
// =====================================================
export const updateGlucometerReading = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;

      if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reading ID",
        });
      }

      const loggedInUser = req.user;

      if (!loggedInUser?.id) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized access" });
      }

      const parsed = updateGlucometerSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: parsed.error.flatten().fieldErrors,
        });
      }

      const existingReading = await glucometerModel.findById(id);
      if (!existingReading) {
        return res.status(404).json({
          success: false,
          message: "Reading not found",
        });
      }

      const isStaff = ["DOCTOR", "NURSE", "ADMIN", "SUPER_ADMIN"].includes(
        loggedInUser.role,
      );

      const isOwner = existingReading.userId.toString() === loggedInUser.id;

      if (!isOwner && !isStaff) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to update this reading",
        });
      }

      //   ==== STARTING TO UPDATE THE READING ====
      // ==========================================
      const { glucoseValue, date, time, period, notes, patientId } =
        parsed.data;

      const timeZone = resolveTimeZone(
        parsed.data.timeZone ?? req.query.timeZone,
      );

      const targetDateStr =
        date ?? existingReading.readingDate.toISOString().slice(0, 10);
      const targetTimeStr =
        time ?? existingReading.readingTime?.toISOString().slice(11, 16);

      if (date) {
        const parsedDate = new Date(`${date}T00:00:00.000Z`);
        if (isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid date format. Use YYYY-MM-DD.",
          });
        }
        existingReading.readingDate = parsedDate;
      }

      if (time) {
        const normalized = normalizeTime(time);
        const parsedTime = normalized
          ? zonedToUtc(targetDateStr, normalized, timeZone)
          : null;

        if (!parsedTime) {
          return res.status(400).json({
            success: false,
            message: "Invalid time (use HH:mm or hh:mm AM/PM)",
          });
        }
        existingReading.readingTime = parsedTime;
      } else if (date) {
        // Re-anchor existing time onto the newly updated date in the user's timezone
        const formattedExisting = formatGlucoseReading(
          existingReading.toObject(),
          timeZone,
        );
        const normalized = normalizeTime(formattedExisting.inputValues.time);
        if (normalized) {
          const reanchoredTime = zonedToUtc(date, normalized, timeZone);
          if (reanchoredTime) {
            existingReading.readingTime = reanchoredTime;
          }
        }
      }

      if (glucoseValue !== undefined) {
        existingReading.glucoseValue = glucoseValue;
      }
      if (period !== undefined) {
        existingReading.period = period;
      }
      if (notes !== undefined) {
        existingReading.notes = notes;
      }

      await existingReading.save();

      return successResponse(
        res,
        formatGlucoseReading(existingReading.toObject(), timeZone),
        "Glucometer reading updated successfully",
      );
    } catch (error) {
      console.error("Error in updateGlucometerReading:", error);
      return controllerHandleError(error, res);
    }
  },
);

// =====================================================
// ========== DELETE GLUCOMETER READING ================
// =====================================================
export const deleteGlucometerReading = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;

      if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid reading ID" });
      }

      const loggedInUser = req.user;
      if (!loggedInUser?.id) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized access" });
      }

      const existingReading = await glucometerModel.findById(id);
      if (!existingReading) {
        return res
          .status(404)
          .json({ success: false, message: "Glucometer reading not found" });
      }

      const isStaff = ["DOCTOR", "NURSE", "ADMIN", "SUPER_ADMIN"].includes(
        loggedInUser.role,
      );
      const isOwner = existingReading.userId.toString() === loggedInUser.id;

      if (!isOwner && !isStaff) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to delete this reading",
        });
      }

      await existingReading.deleteOne();

      return successResponse(
        res,
        { _id: id },
        "Glucometer reading deleted successfully",
      );
    } catch (error: any) {
      console.error("Error in deleteGlucometerReading:", error);
      return controllerHandleError(error, res);
    }
  },
);
