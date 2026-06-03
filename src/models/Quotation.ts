import mongoose, { Schema, models } from "mongoose";

const LineItemSchema = new Schema({
  productId: String,
  productName: String,
  qty: Number,
  unitPrice: Number,
  total: Number,
});

const QuotationSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    customerId: String,
    customerName: String,
    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "rejected"],
      default: "draft",
    },
    validUntil: Date,
    items: [LineItemSchema],
    subtotal: Number,
    tax: Number,
    total: Number,
  },
  { timestamps: true }
);

export const Quotation =
  models.Quotation || mongoose.model("Quotation", QuotationSchema);
