import mongoose from "mongoose";

export type ReadingPeriod =
  | "FASTING"
  | "BEFORE_BREAKFAST"
  | "AFTER_BREAKFAST"
  | "BEFORE_LUNCH"
  | "AFTER_LUNCH"
  | "EVENING"
  | "BEFORE_DINNER"
  | "AFTER_DINNER"
  | "BEDTIME"
  | "RANDOM";

export interface IGlucometerModalType extends Document {
  userId: mongoose.Types.ObjectId;
  glucoseValue: number;
  readingDate: Date;
  readingTime: Date;
  period: ReadingPeriod | string;
  notes: string;
}
