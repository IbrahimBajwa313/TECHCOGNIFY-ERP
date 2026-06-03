import mongoose, { Schema, models } from "mongoose";

const LocationSchema = new Schema(
  {
    name: { type: String, required: true },
    address: String,
  },
  { timestamps: true }
);

export const Location =
  models.Location || mongoose.model("Location", LocationSchema);
