import { NextResponse } from "next/server";
import { Employee } from "@/models/Employee";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET() {
  const data = await withDb(async () => {
    const items = await Employee.find().lean();
    return serialize(items);
  }, () => demoStore.employees);
  return NextResponse.json(data);
}
