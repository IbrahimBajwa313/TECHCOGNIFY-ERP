import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import mongoose from "mongoose";
import {
  DEMO_PRODUCTS,
  DEMO_CUSTOMERS,
  DEMO_QUOTATIONS,
  DEMO_EMPLOYEES,
  DEMO_DOCUMENTS,
  DEMO_EXPENSES,
  DEMO_LOCATIONS,
} from "../src/lib/demo-data";

function loadEnvFile(filename: string) {
  const path = resolve(process.cwd(), filename);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

const uri = process.env.MONGODB_URI ?? "";
if (!uri) {
  console.error("Set MONGODB_URI before running seed");
  process.exit(1);
}

async function seed() {
  await mongoose.connect(uri as string);
  const db = mongoose.connection.db!;
  const collections = [
    "products",
    "customers",
    "quotations",
    "employees",
    "documents",
    "expenses",
    "locations",
    "attendances",
  ];
  for (const name of collections) {
    try {
      await db.collection(name).deleteMany({});
    } catch {
      /* collection may not exist */
    }
  }

  await db.collection("locations").insertMany(
    DEMO_LOCATIONS.map(({ _id, ...r }) => ({ ...r, legacyId: _id }))
  );
  await db.collection("products").insertMany(
    DEMO_PRODUCTS.map(({ _id, expiryDate, ...r }) => ({
      ...r,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
    }))
  );
  await db.collection("customers").insertMany(
    DEMO_CUSTOMERS.map(({ _id, interactions, ...r }) => ({
      ...r,
      interactions: interactions.map((i) => ({
        ...i,
        date: new Date(i.date),
      })),
    }))
  );
  await db.collection("quotations").insertMany(
    DEMO_QUOTATIONS.map(({ _id, createdAt, validUntil, ...r }) => ({
      ...r,
      createdAt: new Date(createdAt),
      validUntil: validUntil ? new Date(validUntil) : undefined,
    }))
  );
  await db.collection("employees").insertMany(
    DEMO_EMPLOYEES.map(({ _id, ...r }) => r)
  );
  await db.collection("documents").insertMany(
    DEMO_DOCUMENTS.map(({ _id, expiryDate, ...r }) => ({
      ...r,
      expiryDate: new Date(expiryDate),
    }))
  );
  await db.collection("expenses").insertMany(
    DEMO_EXPENSES.map(({ _id, date, ...r }) => ({
      ...r,
      date: new Date(date),
    }))
  );

  console.log("Seed complete.");
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
