import { NextRequest, NextResponse } from "next/server";
import { Product } from "@/models/Product";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.toLowerCase();
  const data = await withDb(async () => {
    const filter = q
      ? { $or: [{ name: new RegExp(q, "i") }, { sku: new RegExp(q, "i") }] }
      : {};
    const items = await Product.find(filter).sort({ name: 1 }).lean();
    return serialize(items);
  }, () => {
    let items = demoStore.products;
    if (q) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }
    return items;
  });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const created = await withDb(async () => {
    const doc = await Product.create(body);
    return serialize(doc.toObject());
  }, () => {
    const doc = { _id: `p${Date.now()}`, ...body };
    demoStore.products.push(doc);
    return doc;
  });
  return NextResponse.json(created, { status: 201 });
}
