import { addDays, subDays } from "date-fns";

export const DEMO_LOCATIONS = [
  { _id: "loc1", name: "Downtown Outlet", address: "12 Main Street" },
  { _id: "loc2", name: "Mall Branch", address: "Level 2, City Center Mall" },
  { _id: "loc3", name: "Warehouse Hub", address: "45 Industrial Road" },
];

export const DEMO_PRODUCTS = [
  {
    _id: "p1",
    sku: "MLK-001",
    name: "Organic Whole Milk 1L",
    category: "Dairy",
    costPrice: 1.85,
    sellPrice: 3.49,
    stock: 2,
    minStock: 10,
    unit: "bottle",
    expiryDate: subDays(new Date(), 2).toISOString(),
    locationId: "loc1",
  },
  {
    _id: "p2",
    sku: "BRD-012",
    name: "Artisan Sourdough Loaf",
    category: "Bakery",
    costPrice: 2.1,
    sellPrice: 4.99,
    stock: 45,
    minStock: 15,
    unit: "loaf",
    expiryDate: addDays(new Date(), 3).toISOString(),
    locationId: "loc1",
  },
  {
    _id: "p3",
    sku: "YGT-005",
    name: "Greek Yogurt 500g",
    category: "Dairy",
    costPrice: 1.2,
    sellPrice: 2.79,
    stock: 8,
    minStock: 20,
    unit: "tub",
    expiryDate: addDays(new Date(), 14).toISOString(),
    locationId: "loc2",
  },
  {
    _id: "p4",
    sku: "APL-100",
    name: "Premium Apples (kg)",
    category: "Produce",
    costPrice: 1.5,
    sellPrice: 3.29,
    stock: 120,
    minStock: 30,
    unit: "kg",
    expiryDate: addDays(new Date(), 21).toISOString(),
    locationId: "loc1",
  },
  {
    _id: "p5",
    sku: "CHS-200",
    name: "Aged Cheddar Block",
    category: "Dairy",
    costPrice: 4.5,
    sellPrice: 8.99,
    stock: 1,
    minStock: 8,
    unit: "block",
    expiryDate: subDays(new Date(), 1).toISOString(),
    locationId: "loc2",
  },
];

export const DEMO_CUSTOMERS = [
  {
    _id: "c1",
    name: "Sarah Mitchell",
    email: "sarah.m@email.com",
    phone: "+1 555-0142",
    company: "Mitchell Catering",
    notes: "Prefers morning deliveries. Credit limit approved.",
    interactions: [
      {
        date: subDays(new Date(), 5).toISOString(),
        type: "call",
        summary: "Asked about bulk yogurt pricing for event.",
      },
      {
        date: subDays(new Date(), 1).toISOString(),
        type: "visit",
        summary: "Picked up sample quotation QT-1042.",
      },
    ],
  },
  {
    _id: "c2",
    name: "James Chen",
    email: "jchen@retail.co",
    phone: "+1 555-0198",
    company: "",
    notes: "Regular walk-in. Loyalty member.",
    interactions: [
      {
        date: subDays(new Date(), 12).toISOString(),
        type: "email",
        summary: "Requested price list for organic dairy line.",
      },
    ],
  },
];

export const DEMO_QUOTATIONS = [
  {
    _id: "q1",
    number: "QT-1042",
    customerId: "c1",
    customerName: "Sarah Mitchell",
    status: "sent",
    validUntil: addDays(new Date(), 14).toISOString(),
    items: [
      { productName: "Greek Yogurt 500g", qty: 50, unitPrice: 2.49, total: 124.5 },
      { productName: "Organic Whole Milk 1L", qty: 30, unitPrice: 3.19, total: 95.7 },
    ],
    subtotal: 220.2,
    tax: 17.62,
    total: 237.82,
    createdAt: subDays(new Date(), 1).toISOString(),
  },
];

export const DEMO_EMPLOYEES = [
  { _id: "e1", name: "Alex Rivera", role: "Sales Associate", locationId: "loc1" },
  { _id: "e2", name: "Priya Sharma", role: "Store Manager", locationId: "loc2" },
  { _id: "e3", name: "Marcus Lee", role: "Sales Associate", locationId: "loc1" },
];

export const DEMO_DOCUMENTS = [
  {
    _id: "d1",
    name: "Business Trade License",
    type: "license",
    expiryDate: addDays(new Date(), 12).toISOString(),
    renewalReminderDays: 30,
  },
  {
    _id: "d2",
    name: "Food Handling Certificate",
    type: "certificate",
    expiryDate: addDays(new Date(), 5).toISOString(),
    renewalReminderDays: 14,
  },
  {
    _id: "d3",
    name: "Insurance Policy",
    type: "insurance",
    expiryDate: addDays(new Date(), 90).toISOString(),
    renewalReminderDays: 30,
  },
];

export const DEMO_EXPENSES = [
  {
    _id: "ex1",
    type: "business",
    category: "Supplies",
    amount: 245.0,
    description: "Packaging materials",
    date: subDays(new Date(), 3).toISOString(),
  },
  {
    _id: "ex2",
    type: "personal",
    category: "Transport",
    amount: 42.5,
    description: "Fuel for store visit",
    date: subDays(new Date(), 1).toISOString(),
  },
];

export function getDemoAlerts() {
  const expired = DEMO_PRODUCTS.filter(
    (p) => new Date(p.expiryDate) < new Date()
  );
  const lowStock = DEMO_PRODUCTS.filter((p) => p.stock <= p.minStock);
  const docRenewals = DEMO_DOCUMENTS.filter((d) => {
    const days = Math.ceil(
      (new Date(d.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return days <= d.renewalReminderDays;
  });
  return { expired, lowStock, docRenewals };
}
