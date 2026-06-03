import { NextResponse } from "next/server";
import { Location } from "@/models/Location";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET() {
  const data = await withDb(async () => {
    const items = await Location.find().lean();
    return serialize(items);
  }, () => demoStore.locations);
  return NextResponse.json(data);
}
