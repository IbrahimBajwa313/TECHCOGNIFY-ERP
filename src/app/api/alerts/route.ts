import { NextResponse } from "next/server";
import { Product } from "@/models/Product";
import { Document } from "@/models/Document";
import { withDb, getDemoAlerts, serialize } from "@/lib/api-helpers";

export async function GET() {
  const alerts = await withDb<{
    expired: unknown[];
    lowStock: unknown[];
    docRenewals: unknown[];
  }>(async () => {
    const now = new Date();
    const products = await Product.find().lean();
    const documents = await Document.find().lean();

    const expired = products.filter(
      (p) => p.expiryDate && new Date(p.expiryDate) < now
    );
    const lowStock = products.filter(
      (p) => (p.stock ?? 0) <= (p.minStock ?? 5)
    );
    const docRenewals = documents.filter((d) => {
      if (!d.expiryDate) return false;
      const days = Math.ceil(
        (new Date(d.expiryDate).getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24)
      );
      return days <= (d.renewalReminderDays ?? 30);
    });

    return { expired, lowStock, docRenewals };
  }, () => {
    const { expired, lowStock, docRenewals } = getDemoAlerts();
    return { expired, lowStock, docRenewals };
  });

  return NextResponse.json(serialize(alerts));
}
