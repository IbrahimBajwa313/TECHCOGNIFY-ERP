import { NextRequest, NextResponse } from "next/server";
import { Quotation } from "@/models/Quotation";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";
import { generateQuoteNumber } from "@/lib/utils";

export async function GET() {
  const data = await withDb(async () => {
    const items = await Quotation.find().sort({ createdAt: -1 }).lean();
    return serialize(items);
  }, () => demoStore.quotations);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const number = body.number || (await generateQuoteNumber());
  const subtotal =
    body.items?.reduce(
      (s: number, i: { total: number }) => s + (i.total || 0),
      0
    ) || 0;
  const tax = subtotal * 0.08;
  const payload = {
    ...body,
    number,
    subtotal,
    tax,
    total: subtotal + tax,
    status: body.status || "draft",
  };

  const created = await withDb(async () => {
    const doc = await Quotation.create(payload);
    return serialize(doc.toObject());
  }, () => {
    const doc = {
      _id: `q${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...payload,
    };
    demoStore.quotations.unshift(doc);
    return doc;
  });
  return NextResponse.json(created, { status: 201 });
}
