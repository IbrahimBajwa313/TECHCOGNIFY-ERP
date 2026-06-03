import { NextRequest, NextResponse } from "next/server";
import { Customer } from "@/models/Customer";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const interaction = {
    date: new Date().toISOString(),
    type: body.type || "note",
    summary: body.summary,
  };

  const updated = await withDb(async () => {
    const doc = await Customer.findByIdAndUpdate(
      id,
      { $push: { interactions: interaction } },
      { new: true }
    ).lean();
    return serialize(doc);
  }, () => {
    const c = demoStore.customers.find((x) => x._id === id);
    if (!c) return null;
    c.interactions = c.interactions || [];
    c.interactions.unshift(interaction);
    return c;
  });

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
