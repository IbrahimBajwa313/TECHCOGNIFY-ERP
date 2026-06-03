import mongoose, { Schema, models } from "mongoose";

const DocumentSchema = new Schema(
  {
    name: { type: String, required: true },
    type: String,
    expiryDate: { type: Date, required: true },
    renewalReminderDays: { type: Number, default: 30 },
    notes: String,
  },
  { timestamps: true }
);

export const Document =
  models.Document || mongoose.model("Document", DocumentSchema);
