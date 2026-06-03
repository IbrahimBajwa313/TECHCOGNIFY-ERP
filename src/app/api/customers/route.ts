import { NextRequest, NextResponse } from "next/server";
import { Customer } from "@/models/Customer";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET() {
  const data = await withDb(async () => {
    const items = await Customer.find().sort({ updatedAt: -1 }).lean();
    return serialize(items);
  }, () => demoStore.customers);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const created = await withDb(async () => {
    const doc = await Customer.create(body);
    return serialize(doc.toObject());
  }, () => {
    const doc = {
      _id: `c${Date.now()}`,
      interactions: [],
      ...body,
    };
    demoStore.customers.unshift(doc);
    return doc;
  });
  return NextResponse.json(created, { status: 201 });
}
