import mongoose, { Schema } from "mongoose";
import { IGlucometerModalType } from "./type.js";

const glucoMeterModel = new Schema<IGlucometerModalType>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    glucoseValue: {
      type: Number,
      required: true,
      min: [10, "Glucose reading is too low"],
      max: [1000, "Glucose reading exceeds maximum limit"],
    },
    readingDate: {
      type: Date,
      required: true,
    },
    readingTime: {
      type: Date,
      required: true,
      trim: true,
    },
    period: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

glucoMeterModel.index({ userId: 1, readingDate: -1 });

export default mongoose.model<IGlucometerModalType>(
  "GlucoMeter",
  glucoMeterModel
);