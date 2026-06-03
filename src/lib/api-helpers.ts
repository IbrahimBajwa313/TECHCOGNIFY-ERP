import { connectDB, isDbConfigured } from "./mongodb";
import {
  DEMO_PRODUCTS,
  DEMO_CUSTOMERS,
  DEMO_QUOTATIONS,
  DEMO_EMPLOYEES,
  DEMO_DOCUMENTS,
  DEMO_EXPENSES,
  DEMO_LOCATIONS,
  getDemoAlerts,
} from "./demo-data";

export { isDbConfigured, getDemoAlerts };

export async function withDb<T>(
  handler: () => Promise<T>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fallback: () => any
): Promise<T> {
  if (!isDbConfigured()) return fallback();
  try {
    await connectDB();
    return await handler();
  } catch {
    return fallback();
  }
}

export function serialize<T>(doc: T): T {
  return JSON.parse(JSON.stringify(doc));
}

export const demoStore = {
  products: [...DEMO_PRODUCTS],
  customers: [...DEMO_CUSTOMERS],
  quotations: [...DEMO_QUOTATIONS],
  employees: [...DEMO_EMPLOYEES],
  documents: [...DEMO_DOCUMENTS],
  expenses: [...DEMO_EXPENSES],
  locations: [...DEMO_LOCATIONS],
  attendance: [] as Array<{
    _id: string;
    employeeId: string;
    employeeName: string;
    punchIn?: string;
    punchOut?: string;
    method: string;
  }>,
};
