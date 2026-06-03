import mongoose, { Schema, models } from "mongoose";

const EmployeeSchema = new Schema(
  {
    name: { type: String, required: true },
    role: String,
    locationId: String,
  },
  { timestamps: true }
);

export const Employee =
  models.Employee || mongoose.model("Employee", EmployeeSchema);
