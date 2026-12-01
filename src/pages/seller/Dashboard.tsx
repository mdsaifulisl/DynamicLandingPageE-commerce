import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ProductJson from "../../data/product.json";
import type { Product } from "../../types/product";

type OrderStatus = "Pending" | "Processing" | "Delivered" | "Cancelled";
type SalesRange = "7d" | "30d";

interface RecentOrder {
  id: string;
  customer: string;
  phone: string;
  itemsSummary: string;
  amount: number;
  status: OrderStatus;
  date: string;
}

interface SalesPoint {
  label: string;
  sales: number;
  orders: number;
}

const ALL_PRODUCTS = ProductJson as Product[];

const SALES_TREND_DATA: Record<SalesRange, SalesPoint[]> = {
  "7d": [
    { label: "Wed", sales: 4250, orders: 6 },
    { label: "Thu", sales: 6180, orders: 9 },
    { label: "Fri", sales: 8940, orders: 13 },
    { label: "Sat", sales: 7320, orders: 11 },
    { label: "Sun", sales: 5690, orders: 8 },
    { label: "Mon", sales: 9450, orders: 14 },
    { label: "Tue", sales: 6840, orders: 10 },
  ],
  "30d": [
    { label: "Wk 1", sales: 32400, orders: 48 },
    { label: "Wk 2", sales: 41850, orders: 61 },
    { label: "Wk 3", sales: 38900, orders: 55 },
    { label: "Wk 4", sales: 48610, orders: 72 },
  ],
};

const RECENT_ORDERS: RecentOrder[] = [
  {
    id: "ORD-849201",
    customer: "Tanvir Ahmed",
    phone: "01711-234567",
    itemsSummary: "Premium Linen Shirt (L) × 1",
    amount: 1180,
    status: "Pending",
    date: "Today, 04:20 PM",
  },
  {
    id: "ORD-849198",
    customer: "Nusrat Jahan",
    phone: "01819-876543",
    itemsSummary: "Himsagar Mango (2 kg) × 2",
    amount: 760,
    status: "Processing",
    date: "Today, 01:15 PM",
  },
  {
    id: "ORD-849184",
    customer: "Mehedi Hasan",
    phone: "01912-456789",
    itemsSummary: "Cotton T-Shirt (M) × 2",
    amount: 1160,
    status: "Delivered",
    date: "Yesterday",
  },
  {
    id: "ORD-849172",
    customer: "Farhana Akter",
    phone: "01678-901234",
    itemsSummary: "Premium Linen Shirt (XL) × 1",
    amount: 1240,
    status: "Delivered",
    date: "2 days ago",
  },
];

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Pending: "bg-accentSoft text-cardAccent border border-cardAccent/30",
  Processing: "bg-surface text-primary border border-borderLight",
  Delivered: "bg-primary/10 text-primary border border-primary/20",
  Cancelled: "bg-surface text-textMuted border border-borderLight",
};

interface SalesTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SalesPoint }>;
}

const SalesTrendTooltip: React.FC<SalesTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-borderLight bg-surfaceCard px-3.5 py-2.5 text-xs shadow-md">
      <p className="font-heading font-bold text-primary">{point.label}</p>
      <p className="mt-1 font-extrabold text-cardAccent">
        Revenue: ৳{point.sales.toLocaleString()}
      </p>
      <p className="text-textMuted">Orders: {point.orders}</p>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [salesRange, setSalesRange] = useState<SalesRange>("7d");

  const stats = useMemo(() => {
    const totalProducts = ALL_PRODUCTS.length;
    const totalStockUnits = ALL_PRODUCTS.reduce(
      (sum, item) => sum + Math.max(0, item.stock ?? 0),
      0,
    );
    const lowStockProducts = ALL_PRODUCTS.filter(
      (item) => (item.stock ?? 0) > 0 && (item.stock ?? 0) <= 10,
    );

    const grossOrderValue = RECENT_ORDERS.filter(
      (o) => o.status !== "Cancelled",
    ).reduce((sum, o) => sum + o.amount, 0);

    return {
      totalProducts,
      totalStockUnits,
      lowStockProducts,
      grossOrderValue,
      activeOrdersCount: RECENT_ORDERS.length,
    };
  }, []);

  const salesSummary = useMemo(() => {
    const points = SALES_TREND_DATA[salesRange];
    const totalSales = points.reduce((sum, pt) => sum + pt.sales, 0);
    const totalOrders = points.reduce((sum, pt) => sum + pt.orders, 0);

    return {
      points,
      totalSales,
      totalOrders,
    };
  }, [salesRange]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") return RECENT_ORDERS;
    return RECENT_ORDERS.filter((order) => order.status === statusFilter);
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      {/* Top Welcome & Actions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            Seller Overview
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            Welcome back, Saiful
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            Track your sales trend, catalog stock, and recent customer orders at
            a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seller/products"
            className="rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            Manage Products
          </Link>
          {/* <Link
            to="/seller/products/new"
            className="rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
          >
            + Add New Product
          </Link> */}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Recent Order Volume
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-cardAccent">
              ৳{stats.grossOrderValue.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Across {stats.activeOrdersCount} recent orders
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Catalog Products
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-primary">
              {stats.totalProducts}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Active items in store catalog
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Total Stock Units
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-primary">
              {stats.totalStockUnits}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Available inventory across SKUs
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Low Stock Alerts
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-cardAccent">
              {stats.lowStockProducts.length}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Products with 10 or fewer units left
            </p>
          </div>
        </div>
      </div>

      {/* Sales Trend Section (Recharts) */}
      <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-borderLight bg-cardHeader px-5 py-3.5 text-white sm:flex-row sm:items-center">
          <h3 className="font-heading text-sm font-bold sm:text-base">
            Sales Trend
          </h3>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSalesRange("7d")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                salesRange === "7d"
                  ? "bg-cardAccent text-white"
                  : "bg-white/10 text-white/85 hover:bg-white/20"
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setSalesRange("30d")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                salesRange === "30d"
                  ? "bg-cardAccent text-white"
                  : "bg-white/10 text-white/85 hover:bg-white/20"
              }`}
            >
              Last 30 Days
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* Summary Row */}
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 border-b border-borderLight pb-4">
            <div>
              <p className="text-xs font-medium text-textMuted">
                Total Revenue (
                {salesRange === "7d" ? "Last 7 Days" : "Last 30 Days"})
              </p>
              <p className="mt-1 text-2xl font-extrabold text-cardAccent">
                ৳{salesSummary.totalSales.toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-textMuted">Orders Placed</p>
              <p className="mt-1 text-lg font-bold text-primary">
                {salesSummary.totalOrders} orders
              </p>
            </div>
          </div>

          {/* Recharts AreaChart */}
          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={salesSummary.points}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="salesTrendGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280", fontWeight: 600 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  tickFormatter={(value: number) =>
                    `৳${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`
                  }
                />
                <Tooltip content={<SalesTrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#ea580c"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#salesTrendGradient)"
                  activeDot={{ r: 5, fill: "#ea580c", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders & Low Stock Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 border-b border-borderLight bg-cardHeader px-5 py-3.5 text-white sm:flex-row sm:items-center">
            <h3 className="font-heading text-sm font-bold sm:text-base">
              Recent Orders
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {(["All", "Pending", "Processing", "Delivered"] as const).map(
                (status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? "bg-cardAccent text-white"
                          : "bg-white/10 text-white/85 hover:bg-white/20"
                      }`}
                    >
                      {status}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-borderLight bg-surface text-[11px] font-bold uppercase tracking-wider text-textMuted">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-surface/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-bold text-primary">{order.id}</p>
                      <p className="text-[11px] text-textMuted">{order.date}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-semibold text-primary">
                        {order.customer}
                      </p>
                      <p className="text-[11px] text-textMuted">{order.phone}</p>
                    </td>
                    <td className="max-w-52 px-4 py-3.5 text-xs text-textMuted">
                      <span className="line-clamp-1">{order.itemsSummary}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-extrabold text-cardAccent">
                      ৳{order.amount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          STATUS_BADGE_STYLES[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-xs text-textMuted sm:text-sm"
                    >
                      No orders match the selected status.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Watchlist */}
        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs lg:col-span-4">
          <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
            <h3 className="font-heading text-sm font-bold sm:text-base">
              Low Stock Watchlist
            </h3>
            <span className="rounded bg-cardAccent px-2 py-0.5 text-[11px] font-bold text-white">
              {stats.lowStockProducts.length}
            </span>
          </div>

          <div className="divide-y divide-borderLight p-4">
            {stats.lowStockProducts.length === 0 ? (
              <div className="rounded-xl bg-surface p-6 text-center text-xs text-textMuted sm:text-sm">
                All products currently have healthy stock levels.
              </div>
            ) : (
              stats.lowStockProducts.slice(0, 6).map((item) => {
                const thumb = Array.isArray(item.image)
                  ? item.image[0]
                  : item.image;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={item.title}
                          className="h-11 w-11 shrink-0 rounded-lg border border-borderLight bg-surface object-contain p-1"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="line-clamp-1 text-xs font-bold text-primary sm:text-sm">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-textMuted">
                          {item.categoryLabel}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg bg-accentSoft px-2.5 py-1 text-xs font-extrabold text-cardAccent">
                      {item.stock} left
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;