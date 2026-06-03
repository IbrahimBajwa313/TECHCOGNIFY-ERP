"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

const CHART_COLORS = ["#00c09a", "#00614e", "#00a36e", "#5a6b65", "#8a9a94"];

type TooltipPayload = { value?: number; name?: string };

function ChartTooltip({
  active,
  payload,
  label,
  valuePrefix = "",
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
  valuePrefix?: string;
}) {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  return (
    <div className="rounded-lg border border-tc-border bg-tc-surface px-3 py-2 shadow-lg">
      {label && <p className="text-xs text-tc-muted">{label}</p>}
      <p className="text-sm font-semibold text-tc-text">
        {valuePrefix}
        {typeof val === "number"
          ? valuePrefix === "$"
            ? formatCurrency(val)
            : val.toLocaleString()
          : "—"}
      </p>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`overflow-hidden p-0 ${className ?? ""}`}>
      <div className="border-b border-tc-border/80 px-5 py-4">
        <h3 className="font-medium text-tc-text">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-tc-muted">{subtitle}</p>
        )}
      </div>
      <div className="px-2 pb-4 pt-2">{children}</div>
    </Card>
  );
}

export function RevenueTrendChart({
  data,
}: {
  data: { day: string; revenue: number }[];
}) {
  return (
    <ChartCard
      title="Revenue trend"
      subtitle="Last 7 days across all locations"
      className="lg:col-span-2"
    >
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00c09a" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#00c09a" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#cfe0da" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "#5a6b65", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#5a6b65", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
            />
            <Tooltip content={<ChartTooltip valuePrefix="$" />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#00614e"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export function CategoryMixChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ChartCard title="Category mix" subtitle="Retail value at sell price">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={88}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const p = payload[0].payload as { name: string; value: number };
                const pct = total ? Math.round((p.value / total) * 100) : 0;
                return (
                  <div className="rounded-lg border border-tc-border bg-tc-surface px-3 py-2 shadow-lg">
                    <p className="text-xs text-tc-muted">{p.name}</p>
                    <p className="text-sm font-semibold text-tc-text">
                      {formatCurrency(p.value)} · {pct}%
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 px-4 pb-2">
        {data.map((d, i) => (
          <span key={d.name} className="flex items-center gap-1.5 text-xs text-tc-muted">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
            />
            {d.name}
          </span>
        ))}
      </div>
    </ChartCard>
  );
}

export function StockByLocationChart({
  data,
}: {
  data: { location: string; units: number }[];
}) {
  return (
    <ChartCard title="Stock by location" subtitle="Units on hand per outlet">
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cfe0da" vertical={false} />
            <XAxis
              dataKey="location"
              tick={{ fill: "#5a6b65", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(v) =>
                v.length > 12 ? `${v.slice(0, 10)}…` : v
              }
            />
            <YAxis
              tick={{ fill: "#5a6b65", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="units" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={i % 2 === 0 ? "#00c09a" : "#00614e"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

export function ExpenseBreakdownChart({
  data,
}: {
  data: { category: string; amount: number }[];
}) {
  return (
    <ChartCard title="Expenses" subtitle="Business spend by category">
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 8, right: 16, left: 4, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#cfe0da" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#5a6b65", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <YAxis
              type="category"
              dataKey="category"
              width={72}
              tick={{ fill: "#5a6b65", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip valuePrefix="$" />} />
            <Bar dataKey="amount" fill="#00614e" radius={[0, 6, 6, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
