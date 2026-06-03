import mongoose, { Schema, models } from "mongoose";

const AttendanceSchema = new Schema(
  {
    employeeId: { type: String, required: true },
    employeeName: String,
    punchIn: Date,
    punchOut: Date,
    method: { type: String, default: "biometric" },
    locationId: String,
  },
  { timestamps: true }
);

export const Attendance =
  models.Attendance || mongoose.model("Attendance", AttendanceSchema);
