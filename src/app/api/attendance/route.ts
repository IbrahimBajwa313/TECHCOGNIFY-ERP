import { NextRequest, NextResponse } from "next/server";
import { Attendance } from "@/models/Attendance";
import { withDb, demoStore, serialize } from "@/lib/api-helpers";

export async function GET() {
  const data = await withDb(async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const items = await Attendance.find({
      createdAt: { $gte: today },
    })
      .sort({ punchIn: -1 })
      .lean();
    return serialize(items);
  }, () => demoStore.attendance);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { employeeId, employeeName, action } = body;

  const result = await withDb(async () => {
    if (action === "out") {
      const open = await Attendance.findOne({
        employeeId,
        punchOut: { $exists: false },
      }).sort({ punchIn: -1 });
      if (!open) return null;
      open.punchOut = new Date();
      await open.save();
      return serialize(open.toObject());
    }
    const doc = await Attendance.create({
      employeeId,
      employeeName,
      punchIn: new Date(),
      method: "biometric",
    });
    return serialize(doc.toObject());
  }, () => {
    if (action === "out") {
      const open = [...demoStore.attendance]
        .reverse()
        .find((a) => a.employeeId === employeeId && !a.punchOut);
      if (!open) return null;
      open.punchOut = new Date().toISOString();
      return open;
    }
    const doc = {
      _id: `a${Date.now()}`,
      employeeId,
      employeeName,
      punchIn: new Date().toISOString(),
      method: "biometric",
    };
    demoStore.attendance.unshift(doc);
    return doc;
  });

  if (!result) {
    return NextResponse.json({ error: "No open punch found" }, { status: 400 });
  }
  return NextResponse.json(result, { status: 201 });
}
