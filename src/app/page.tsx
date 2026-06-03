"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  Tags,
  Users,
  FileText,
  Fingerprint,
  ArrowRight,
  Package,
  Bell,
  DollarSign,
  Warehouse,
  Sparkles,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  RevenueTrendChart,
  CategoryMixChart,
  StockByLocationChart,
  ExpenseBreakdownChart,
} from "@/components/dashboard/DashboardCharts";
import {
  buildRevenueTrend,
  buildCategoryMix,
  buildStockByLocation,
  buildExpenseBreakdown,
  computeInventoryValue,
  type ProductRow,
  type ExpenseRow,
  type LocationRow,
} from "@/lib/dashboard-analytics";
import { formatCurrency } from "@/lib/utils";

type AlertBundle = {
  expired?: { name: string; sku: string }[];
  lowStock?: { name: string; stock: number }[];
  docRenewals?: { name: string }[];
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    products: 0,
    customers: 0,
    quotes: 0,
    alerts: 0,
    inventoryValue: 0,
    quotePipeline: 0,
  });
  const [revenueTrend, setRevenueTrend] = useState<
    { day: string; revenue: number }[]
  >([]);
  const [categoryMix, setCategoryMix] = useState<
    { name: string; value: number }[]
  >([]);
  const [stockByLocation, setStockByLocation] = useState<
    { location: string; units: number }[]
  >([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<
    { category: string; amount: number }[]
  >([]);
  const [alertItems, setAlertItems] = useState<
    { type: string; title: string; detail: string }[]
  >([]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/quotations").then((r) => r.json()),
      fetch("/api/alerts").then((r) => r.json()),
      fetch("/api/expenses").then((r) => r.json()),
      fetch("/api/locations").then((r) => r.json()),
    ])
      .then(([products, customers, quotes, alerts, expenses, locations]) => {
        const alertBundle = alerts as AlertBundle;
        const alertCount =
          (alertBundle.expired?.length || 0) +
          (alertBundle.lowStock?.length || 0) +
          (alertBundle.docRenewals?.length || 0);

        const quotePipeline = (quotes as { total?: number }[]).reduce(
          (s, q) => s + (q.total || 0),
          0
        );
        const invValue = computeInventoryValue(products as ProductRow[]);

        setStats({
          products: products.length,
          customers: customers.length,
          quotes: quotes.length,
          alerts: alertCount,
          inventoryValue: invValue,
          quotePipeline,
        });

        setRevenueTrend(buildRevenueTrend(quotePipeline));
        setCategoryMix(buildCategoryMix(products as ProductRow[]));
        setStockByLocation(
          buildStockByLocation(
            products as ProductRow[],
            locations as LocationRow[]
          )
        );
        setExpenseBreakdown(
          buildExpenseBreakdown(
            (expenses as ExpenseRow[]).filter((e) => e.type === "business")
          )
        );

        const items: { type: string; title: string; detail: string }[] = [];
        alertBundle.expired?.slice(0, 2).forEach((p) => {
          items.push({
            type: "expired",
            title: p.name,
            detail: `SKU ${p.sku} — past expiry`,
          });
        });
        alertBundle.lowStock?.slice(0, 2).forEach((p) => {
          items.push({
            type: "stock",
            title: p.name,
            detail: `${p.stock} units remaining`,
          });
        });
        alertBundle.docRenewals?.slice(0, 2).forEach((d) => {
          items.push({
            type: "doc",
            title: d.name,
            detail: "Renewal window open",
          });
        });
        setAlertItems(items);
      })
      .finally(() => setLoading(false));
  }, []);

  const shortcuts = [
    {
      href: "/price-list",
      icon: Tags,
      title: "Price List",
      desc: "Confirm cost prices on the spot",
    },
    {
      href: "/customers",
      icon: Users,
      title: "Customers",
      desc: "Notes & contact history",
    },
    {
      href: "/quotations/new",
      icon: FileText,
      title: "New Quotation",
      desc: "Create & print instantly",
    },
    {
      href: "/attendance",
      icon: Fingerprint,
      title: "Biometric Punch",
      desc: "Sales team check-in/out",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-tc-border/80 tc-glow">
        <div className="absolute inset-0 tc-gradient opacity-[0.07]" />
        <div
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-tc-mint/20 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-tc-deep/10 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6 px-6 py-7 sm:px-8">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-tc-deep">
              <Sparkles className="h-3.5 w-3.5 text-tc-mint" />
              TechCognify ERP
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-tc-text sm:text-4xl">
              {greeting}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-tc-muted">
              Real-time overview across Downtown, Mall Branch, and Warehouse Hub.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 text-right">
            <p className="text-sm font-medium text-tc-text">
              {format(new Date(), "EEEE, MMM d")}
            </p>
            <p className="text-xs text-tc-muted">3 locations · live demo data</p>
            <Link
              href="/reports"
              className="mt-1 inline-flex items-center gap-1 rounded-lg border border-tc-border bg-tc-surface/90 px-3 py-1.5 text-xs font-medium text-tc-deep transition-colors hover:border-tc-mint/50 hover:bg-tc-accent-soft"
            >
              Full reports
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="h-1 tc-gradient-h" />
      </section>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Products"
          value={loading ? "—" : stats.products}
          icon={Package}
          trend={8}
          trendLabel="vs last month"
        />
        <StatCard
          label="Customers"
          value={loading ? "—" : stats.customers}
          icon={Users}
          trend={12}
          trendLabel="active accounts"
        />
        <StatCard
          label="Quote pipeline"
          value={loading ? "—" : formatCurrency(stats.quotePipeline)}
          icon={FileText}
          highlight
          trend={5}
          trendLabel={`${stats.quotes} open quotes`}
        />
        <StatCard
          label="Active alerts"
          value={loading ? "—" : stats.alerts}
          icon={Bell}
          warn
          trend={stats.alerts > 0 ? -3 : 0}
          trendLabel="requires attention"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Inventory value (cost)"
          value={loading ? "—" : formatCurrency(stats.inventoryValue)}
          icon={Warehouse}
          trend={4}
        />
        <StatCard
          label="Est. weekly revenue"
          value={
            loading || !revenueTrend.length
              ? "—"
              : formatCurrency(
                  revenueTrend.reduce((s, d) => s + d.revenue, 0)
                )
          }
          icon={DollarSign}
          highlight
          trend={11}
          trendLabel="7-day rolling total"
        />
      </div>

      {/* Charts */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-tc-muted">
            Analytics
          </h2>
          {!loading && (
            <span className="text-xs text-tc-placeholder">Updated just now</span>
          )}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {revenueTrend.length > 0 && (
            <RevenueTrendChart data={revenueTrend} />
          )}
          {categoryMix.length > 0 && (
            <CategoryMixChart data={categoryMix} />
          )}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {stockByLocation.length > 0 && (
            <StockByLocationChart data={stockByLocation} />
          )}
          {expenseBreakdown.length > 0 && (
            <ExpenseBreakdownChart data={expenseBreakdown} />
          )}
        </div>
      </div>

      {/* Quick access + alerts */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-tc-muted">
            Quick access
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {shortcuts.map(({ href, icon: Icon, title, desc }) => (
              <Link key={href} href={href}>
                <Card className="group flex items-center gap-4 border-tc-border/90 p-4 transition-all hover:-translate-y-0.5 hover:border-tc-mint/40">
                  <div className="rounded-xl bg-tc-accent-soft p-3 transition-all group-hover:tc-gradient group-hover:shadow-md">
                    <Icon className="h-5 w-5 text-tc-deep transition-colors group-hover:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-tc-text">{title}</p>
                    <p className="truncate text-sm text-tc-muted">{desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-tc-placeholder transition-transform group-hover:translate-x-0.5 group-hover:text-tc-mint" />
                </Card>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-tc-muted">
            Priority alerts
          </h2>
          <Card className="overflow-hidden p-0">
            <div className="tc-gradient-h px-5 py-3">
              <div className="flex items-center gap-2 text-white">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm font-medium">
                  {stats.alerts} active items
                </span>
              </div>
            </div>
            <ul className="divide-y divide-tc-border/60">
              {alertItems.length === 0 && !loading && (
                <li className="px-5 py-6 text-center text-sm text-tc-muted">
                  All clear — no urgent alerts
                </li>
              )}
              {alertItems.map((item, i) => (
                <li key={i} className="px-5 py-3.5">
                  <p className="text-sm font-medium text-tc-text">{item.title}</p>
                  <p className="mt-0.5 text-xs text-tc-muted">{item.detail}</p>
                </li>
              ))}
              {loading && (
                <li className="px-5 py-6 text-center text-sm text-tc-placeholder">
                  Loading alerts…
                </li>
              )}
            </ul>
            <div className="border-t border-tc-border/60 px-5 py-3">
              <Link
                href="/inventory"
                className="text-xs font-medium text-tc-deep hover:text-tc-mint"
              >
                View inventory →
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Feature highlights */}
      <Card className="overflow-hidden border-tc-border/80 p-0">
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl tc-gradient p-2.5">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-medium text-tc-text">
                Built for multi-location retail
              </h3>
              <p className="mt-1 text-sm text-tc-muted">
                Inventory, POS, quotations, and compliance in one workspace.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Multi-outlet stock",
              "Quick POS",
              "Expiry alerts",
              "Doc renewals",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-tc-border bg-tc-muted-bg/60 px-3 py-1 text-xs text-tc-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
