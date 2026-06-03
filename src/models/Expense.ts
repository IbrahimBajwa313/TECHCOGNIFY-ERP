import mongoose, { Schema, models } from "mongoose";

const ExpenseSchema = new Schema(
  {
    type: { type: String, enum: ["business", "personal"], required: true },
    category: String,
    amount: { type: Number, required: true },
    description: String,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Expense =
  models.Expense || mongoose.model("Expense", ExpenseSchema);
