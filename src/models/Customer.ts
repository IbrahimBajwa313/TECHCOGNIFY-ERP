import mongoose, { Schema, models } from "mongoose";

const InteractionSchema = new Schema({
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ["call", "visit", "email", "note"], default: "note" },
  summary: String,
});

const CustomerSchema = new Schema(
  {
    name: { type: String, required: true },
    email: String,
    phone: String,
    company: String,
    notes: String,
    interactions: [InteractionSchema],
  },
  { timestamps: true }
);

export const Customer =
  models.Customer || mongoose.model("Customer", CustomerSchema);
