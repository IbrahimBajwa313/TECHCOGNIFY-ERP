import { NextRequest, NextResponse } from "next/server";
import { Expense } from "@/models/Expense";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");
  const data = await withDb(async () => {
    const filter = type ? { type } : {};
    const items = await Expense.find(filter).sort({ date: -1 }).lean();
    return serialize(items);
  }, () => {
    let items = demoStore.expenses;
    if (type) items = items.filter((e) => e.type === type);
    return items;
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const created = await withDb(async () => {
    const doc = await Expense.create(body);
    return serialize(doc.toObject());
  }, () => {
    const doc = {
      _id: `ex${Date.now()}`,
      date: new Date().toISOString(),
      ...body,
    };
    demoStore.expenses.unshift(doc);
    return doc;
  });
  return NextResponse.json(created, { status: 201 });
}
