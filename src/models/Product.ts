import mongoose, { Schema, models } from "mongoose";

const ProductSchema = new Schema(
  {
    sku: { type: String, required: true },
    name: { type: String, required: true },
    category: String,
    costPrice: { type: Number, required: true },
    sellPrice: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    minStock: { type: Number, default: 5 },
    unit: { type: String, default: "unit" },
    expiryDate: Date,
    locationId: String,
  },
  { timestamps: true }
);

export const Product =
  models.Product || mongoose.model("Product", ProductSchema);
