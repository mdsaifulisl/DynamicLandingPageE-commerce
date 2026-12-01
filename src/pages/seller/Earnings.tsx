import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Wallet,
  X,
} from "lucide-react";

type EarningsPeriod = "7d" | "30d";
type PayoutStatus = "Paid" | "Processing" | "Pending";

interface EarningsPoint {
  label: string;
  grossSales: number;
  netEarnings: number;
  orders: number;
}

interface PayoutRecord {
  id: string;
  reference: string;
  method: "bKash Merchant" | "Bank Transfer" | "Nagad Merchant";
  accountMasked: string;
  grossAmount: number;
  platformFee: number;
  netAmount: number;
  status: PayoutStatus;
  date: string;
}

const EARNINGS_SERIES: Record<EarningsPeriod, EarningsPoint[]> = {
  "7d": [
    { label: "Wed", grossSales: 4250, netEarnings: 3910, orders: 6 },
    { label: "Thu", grossSales: 6180, netEarnings: 5685, orders: 9 },
    { label: "Fri", grossSales: 8940, netEarnings: 8225, orders: 13 },
    { label: "Sat", grossSales: 7320, netEarnings: 6735, orders: 11 },
    { label: "Sun", grossSales: 5690, netEarnings: 5235, orders: 8 },
    { label: "Mon", grossSales: 9450, netEarnings: 8695, orders: 14 },
    { label: "Tue", grossSales: 6840, netEarnings: 6290, orders: 10 },
  ],
  "30d": [
    { label: "Wk 1", grossSales: 32400, netEarnings: 29808, orders: 48 },
    { label: "Wk 2", grossSales: 41850, netEarnings: 38502, orders: 61 },
    { label: "Wk 3", grossSales: 38900, netEarnings: 35788, orders: 55 },
    { label: "Wk 4", grossSales: 48610, netEarnings: 44721, orders: 72 },
  ],
};

const INITIAL_PAYOUTS: PayoutRecord[] = [
  {
    id: "PAY-30941",
    reference: "TXN-BD-992814",
    method: "bKash Merchant",
    accountMasked: "01711-XXXXXX67",
    grossAmount: 24500,
    platformFee: 1960,
    netAmount: 22540,
    status: "Paid",
    date: "Nov 28, 2026",
  },
  {
    id: "PAY-30928",
    reference: "TXN-BD-991402",
    method: "Bank Transfer",
    accountMasked: "DBBL •••• 4821",
    grossAmount: 18200,
    platformFee: 1456,
    netAmount: 16744,
    status: "Processing",
    date: "Nov 24, 2026",
  },
  {
    id: "PAY-30905",
    reference: "TXN-BD-988731",
    method: "bKash Merchant",
    accountMasked: "01711-XXXXXX67",
    grossAmount: 31000,
    platformFee: 2480,
    netAmount: 28520,
    status: "Paid",
    date: "Nov 17, 2026",
  },
  {
    id: "PAY-30879",
    reference: "TXN-BD-985119",
    method: "Nagad Merchant",
    accountMasked: "01819-XXXXXX43",
    grossAmount: 15400,
    platformFee: 1232,
    netAmount: 14168,
    status: "Paid",
    date: "Nov 10, 2026",
  },
];

const PAYOUT_BADGE_STYLES: Record<
  PayoutStatus,
  { badge: string; icon: React.ReactNode }
> = {
  Paid: {
    badge: "bg-primary/10 text-primary border border-primary/20",
    icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  Processing: {
    badge: "bg-accentSoft text-cardAccent border border-cardAccent/30",
    icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  Pending: {
    badge: "bg-surface text-textMuted border border-borderLight",
    icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
  },
};

interface EarningsTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: EarningsPoint }>;
}

const EarningsChartTooltip: React.FC<EarningsTooltipProps> = ({
  active,
  payload,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-borderLight bg-surfaceCard px-3.5 py-2.5 text-xs shadow-md">
      <p className="font-heading font-bold text-primary">{point.label}</p>
      <p className="mt-1 font-extrabold text-cardAccent">
        Net Earnings: ৳{point.netEarnings.toLocaleString()}
      </p>
      <p className="text-textMuted">
        Gross Sales: ৳{point.grossSales.toLocaleString()}
      </p>
      <p className="text-textMuted">Orders: {point.orders}</p>
    </div>
  );
};

export const Earnings: React.FC = () => {
  const [period, setPeriod] = useState<EarningsPeriod>("7d");
  const [payouts, setPayouts] = useState<PayoutRecord[]>(INITIAL_PAYOUTS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"All" | PayoutStatus>(
    "All",
  );
  const [availableBalance, setAvailableBalance] = useState<number>(14850);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState<boolean>(false);
  const [withdrawMethod, setWithdrawMethod] =
    useState<PayoutRecord["method"]>("bKash Merchant");
  const [withdrawAmount, setWithdrawAmount] = useState<string>("5000");
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  const chartSummary = useMemo(() => {
    const points = EARNINGS_SERIES[period];
    const totalGross = points.reduce((sum, pt) => sum + pt.grossSales, 0);
    const totalNet = points.reduce((sum, pt) => sum + pt.netEarnings, 0);
    const totalFees = Math.max(0, totalGross - totalNet);

    return { points, totalGross, totalNet, totalFees };
  }, [period]);

  const totalPaidOut = useMemo(
    () =>
      payouts
        .filter((item) => item.status === "Paid")
        .reduce((sum, item) => sum + item.netAmount, 0),
    [payouts],
  );

  const filteredPayouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return payouts.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q) ||
        item.accountMasked.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [payouts, searchQuery, statusFilter]);

  const handleOpenWithdrawModal = () => {
    setWithdrawError(null);
    setWithdrawAmount(String(Math.min(5000, availableBalance)));
    setIsWithdrawOpen(true);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);

    const amount = Number(withdrawAmount);
    if (!Number.isFinite(amount) || amount < 500) {
      setWithdrawError("Minimum payout withdrawal is ৳500.");
      return;
    }
    if (amount > availableBalance) {
      setWithdrawError(
        `Amount exceeds available balance (৳${availableBalance.toLocaleString()}).`,
      );
      return;
    }

    const feeRate = 0.08;
    const platformFee = Math.round(amount * feeRate);
    const netAmount = Math.max(0, amount - platformFee);
    const randomNum = Math.floor(100000 + Math.random() * 900000);

    const newPayout: PayoutRecord = {
      id: `PAY-${Math.floor(30950 + Math.random() * 900)}`,
      reference: `TXN-BD-${randomNum}`,
      method: withdrawMethod,
      accountMasked:
        withdrawMethod === "bKash Merchant"
          ? "01711-XXXXXX67"
          : withdrawMethod === "Nagad Merchant"
            ? "01819-XXXXXX43"
            : "DBBL •••• 4821",
      grossAmount: amount,
      platformFee,
      netAmount,
      status: "Processing",
      date: "Dec 1, 2026",
    };

    setPayouts((prev) => [newPayout, ...prev]);
    setAvailableBalance((prev) => Math.max(0, prev - amount));
    setIsWithdrawOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            Revenue & Payouts
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            Earnings
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            Monitor net revenue, platform fees, available balance, and payout
            settlement history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seller/orders"
            className="inline-flex items-center justify-center rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            View Orders
          </Link>
          <button
            type="button"
            onClick={handleOpenWithdrawModal}
            disabled={availableBalance < 500}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>Request Payout</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Available Balance
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-cardAccent">
              ৳{availableBalance.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Ready for payout withdrawal
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Net Earnings ({period === "7d" ? "7 Days" : "30 Days"})
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-primary">
              ৳{chartSummary.totalNet.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              After platform & service fees
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Gross Sales ({period === "7d" ? "7 Days" : "30 Days"})
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-primary">
              ৳{chartSummary.totalGross.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Fees: ৳{chartSummary.totalFees.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="bg-cardHeader px-4 py-2 text-xs font-bold text-white">
            Total Settled Payouts
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-2xl font-extrabold text-primary">
              ৳{totalPaidOut.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-textMuted">
              Transferred to connected accounts
            </p>
          </div>
        </div>
      </div>

      {/* Net Earnings Chart Card */}
      <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-borderLight bg-cardHeader px-5 py-3.5 text-white sm:flex-row sm:items-center">
          <h3 className="font-heading text-sm font-bold sm:text-base">
            Net Earnings Overview
          </h3>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPeriod("7d")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                period === "7d"
                  ? "bg-cardAccent text-white"
                  : "bg-white/10 text-white/85 hover:bg-white/20"
              }`}
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setPeriod("30d")}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                period === "30d"
                  ? "bg-cardAccent text-white"
                  : "bg-white/10 text-white/85 hover:bg-white/20"
              }`}
            >
              Last 30 Days
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4 border-b border-borderLight pb-4">
            <div>
              <p className="text-xs font-medium text-textMuted">
                Net Earnings (
                {period === "7d" ? "Last 7 Days" : "Last 30 Days"})
              </p>
              <p className="mt-1 text-2xl font-extrabold text-cardAccent">
                ৳{chartSummary.totalNet.toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-textMuted">
                Gross Sales Volume
              </p>
              <p className="mt-1 text-lg font-bold text-primary">
                ৳{chartSummary.totalGross.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartSummary.points}
                margin={{ top: 12, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: "#e5e7eb" }}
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
                <Tooltip
                  cursor={{ fill: "rgba(234, 88, 12, 0.06)" }}
                  content={<EarningsChartTooltip />}
                />
                <Bar
                  dataKey="netEarnings"
                  barSize={18}
                  radius={[8, 8, 0, 0]}
                  fill="#0f172a"
                  activeBar={{ fill: "#ea580c" }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Payout History Section */}
      <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-borderLight bg-cardHeader px-5 py-3.5 text-white sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-cardAccent" aria-hidden="true" />
            <h3 className="font-heading text-sm font-bold sm:text-base">
              Payout History ({filteredPayouts.length})
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["All", "Paid", "Processing", "Pending"] as const).map(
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

        <div className="border-b border-borderLight bg-surface/50 p-4">
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by payout ID, transaction ref, or method..."
              aria-label="Search payout history"
              className="w-full rounded-xl border border-borderLight bg-surfaceCard py-2 pl-9 pr-3.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-borderLight bg-surface text-[11px] font-bold uppercase tracking-wider text-textMuted">
                <th className="px-4 py-3">Payout ID</th>
                <th className="px-4 py-3">Method & Account</th>
                <th className="px-4 py-3">Gross</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Net Paid</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-borderLight">
              {filteredPayouts.map((payout) => {
                const badgeStyle = PAYOUT_BADGE_STYLES[payout.status];

                return (
                  <tr
                    key={payout.id}
                    className="transition hover:bg-surface/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-bold text-primary">{payout.id}</p>
                      <p className="text-[11px] text-textMuted">
                        {payout.date} • {payout.reference}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-semibold text-primary">
                        {payout.method}
                      </p>
                      <p className="text-[11px] text-textMuted">
                        {payout.accountMasked}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-primary">
                      ৳{payout.grossAmount.toLocaleString()}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-textMuted">
                      -৳{payout.platformFee.toLocaleString()}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 font-extrabold text-cardAccent">
                      ৳{payout.netAmount.toLocaleString()}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${badgeStyle.badge}`}
                      >
                        {badgeStyle.icon}
                        <span>{payout.status}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}

              {filteredPayouts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-textMuted sm:text-sm"
                  >
                    No payout records match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Payout Modal */}
      {isWithdrawOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-4 backdrop-blur-[1px]"
          onClick={() => setIsWithdrawOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <ArrowUpRight
                  className="h-4 w-4 text-cardAccent"
                  aria-hidden="true"
                />
                <h4 className="font-heading text-sm font-bold sm:text-base">
                  Request Payout
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsWithdrawOpen(false)}
                aria-label="Close payout modal"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 p-1 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4 p-5">
              <div className="rounded-xl border border-borderLight bg-surface p-3.5 text-xs">
                <span className="text-textMuted">Available Balance: </span>
                <span className="font-extrabold text-cardAccent">
                  ৳{availableBalance.toLocaleString()}
                </span>
              </div>

              {withdrawError && (
                <div
                  role="alert"
                  className="rounded-xl border border-cardAccent/40 bg-accentSoft px-3.5 py-2.5 text-xs font-semibold text-cardAccent"
                >
                  {withdrawError}
                </div>
              )}

              <div>
                <label
                  htmlFor="payout-method"
                  className="block text-xs font-bold text-primary"
                >
                  Payout Method
                </label>
                <select
                  id="payout-method"
                  value={withdrawMethod}
                  onChange={(e) =>
                    setWithdrawMethod(e.target.value as PayoutRecord["method"])
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs font-medium text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                >
                  <option value="bKash Merchant">
                    bKash Merchant (01711-XXXXXX67)
                  </option>
                  <option value="Bank Transfer">
                    Bank Transfer (DBBL •••• 4821)
                  </option>
                  <option value="Nagad Merchant">
                    Nagad Merchant (01819-XXXXXX43)
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="payout-amount"
                  className="block text-xs font-bold text-primary"
                >
                  Withdrawal Amount (৳, min ৳500)
                </label>
                <input
                  id="payout-amount"
                  type="number"
                  min={500}
                  max={availableBalance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWithdrawOpen(false)}
                  className="rounded-xl border border-borderLight bg-surface px-4 py-2 text-xs font-semibold text-primary transition hover:bg-accentSoft"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primaryHover"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Earnings;