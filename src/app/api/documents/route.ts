import { NextRequest, NextResponse } from "next/server";
import { Document } from "@/models/Document";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET() {
  const data = await withDb(async () => {
    const items = await Document.find().sort({ expiryDate: 1 }).lean();
    return serialize(items);
  }, () => demoStore.documents);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const created = await withDb(async () => {
    const doc = await Document.create(body);
    return serialize(doc.toObject());
  }, () => {
    const doc = { _id: `d${Date.now()}`, ...body };
    demoStore.documents.push(doc);
    return doc;
  });
  return NextResponse.json(created, { status: 201 });
}
