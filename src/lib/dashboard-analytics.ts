import { format, subDays } from "date-fns";

export type ProductRow = {
  category: string;
  stock: number;
  costPrice: number;
  sellPrice: number;
  locationId: string;
};

export type ExpenseRow = {
  type: string;
  category: string;
  amount: number;
};

export type LocationRow = { _id: string; name: string };

/** Demo weekly revenue trend (scales slightly with quote pipeline). */
export function buildRevenueTrend(quoteTotal: number) {
  const base = Math.max(quoteTotal * 0.35, 420);
  const days = 7;
  return Array.from({ length: days }, (_, i) => {
    const d = subDays(new Date(), days - 1 - i);
    const wave = 1 + Math.sin(i * 0.9) * 0.12 + (i === 5 ? 0.18 : 0);
    return {
      day: format(d, "EEE"),
      revenue: Math.round(base * wave * (0.88 + i * 0.04)),
    };
  });
}

export function buildCategoryMix(products: ProductRow[]) {
  const map = new Map<string, number>();
  for (const p of products) {
    const value = p.stock * p.sellPrice;
    map.set(p.category, (map.get(p.category) || 0) + value);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);
}

export function buildStockByLocation(
  products: ProductRow[],
  locations: LocationRow[]
) {
  const nameById = new Map(locations.map((l) => [l._id, l.name]));
  const map = new Map<string, number>();
  for (const p of products) {
    const label = nameById.get(p.locationId) || p.locationId;
    map.set(label, (map.get(label) || 0) + p.stock);
  }
  return [...map.entries()].map(([location, units]) => ({ location, units }));
}

export function buildExpenseBreakdown(expenses: ExpenseRow[]) {
  const map = new Map<string, number>();
  for (const e of expenses) {
    map.set(e.category, (map.get(e.category) || 0) + e.amount);
  }
  return [...map.entries()].map(([category, amount]) => ({
    category,
    amount: Math.round(amount * 100) / 100,
  }));
}

export function computeInventoryValue(products: ProductRow[]) {
  return products.reduce((s, p) => s + p.stock * p.costPrice, 0);
}
