import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Eye,
  Package,
  Plus,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";

export type SellerOrderStatus =
  | "Pending"
  | "Processing"
  | "Delivered"
  | "Cancelled";

export interface SellerOrderItem {
  productId: string;
  title: string;
  image?: string;
  price: number;
  quantity: number;
  selectedAttributes?: {
    size?: string;
    color?: string;
    unit?: string;
  };
}

export interface SellerOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: "Cash on Delivery" | "bKash" | "Nagad" | "Card";
  deliveryCharge: number;
  items: SellerOrderItem[];
  status: SellerOrderStatus;
  createdAt: string;
  note?: string;
}

const INITIAL_ORDERS: SellerOrder[] = [
  {
    id: "ORD-849201",
    customerName: "Tanvir Ahmed",
    phone: "01711-234567",
    address: "House 14, Road 6, Dhanmondi",
    city: "Dhaka",
    paymentMethod: "Cash on Delivery",
    deliveryCharge: 60,
    status: "Pending",
    createdAt: "Today, 04:20 PM",
    note: "Call before arriving at the gate.",
    items: [
      {
        productId: "cl-115",
        title: "প্রিমিয়াম লিনেন শার্ট",
        image:
          "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80",
        price: 1120,
        quantity: 1,
        selectedAttributes: { size: "L", color: "Sky Blue" },
      },
    ],
  },
  {
    id: "ORD-849198",
    customerName: "Nusrat Jahan",
    phone: "01819-876543",
    address: "22/B Agrabad Commercial Area",
    city: "Chattogram",
    paymentMethod: "bKash",
    deliveryCharge: 120,
    status: "Processing",
    createdAt: "Today, 01:15 PM",
    items: [
      {
        productId: "cl-101",
        title: "প্রিমিয়াম কটন টি-শার্ট",
        image:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
        price: 520,
        quantity: 2,
        selectedAttributes: { size: "M", color: "Black" },
      },
    ],
  },
  {
    id: "ORD-849184",
    customerName: "Mehedi Hasan",
    phone: "01912-456789",
    address: "Sector 7, House 19, Uttara",
    city: "Dhaka",
    paymentMethod: "Cash on Delivery",
    deliveryCharge: 60,
    status: "Delivered",
    createdAt: "Yesterday, 06:45 PM",
    items: [
      {
        productId: "cl-103",
        title: "স্লিম ফিট ডেনিম জিন্স",
        image:
          "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
        price: 1190,
        quantity: 1,
        selectedAttributes: { size: "32", color: "Blue" },
      },
    ],
  },
  {
    id: "ORD-849172",
    customerName: "Farhana Akter",
    phone: "01678-901234",
    address: "108 KDA Avenue, Sonadanga",
    city: "Khulna",
    paymentMethod: "Nagad",
    deliveryCharge: 120,
    status: "Delivered",
    createdAt: "2 days ago",
    items: [
      {
        productId: "cl-104",
        title: "হুডি সোয়েটশার্ট",
        image:
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
        price: 999,
        quantity: 1,
        selectedAttributes: { size: "L", color: "Grey" },
      },
    ],
  },
  {
    id: "ORD-849159",
    customerName: "Rashedul Karim",
    phone: "01555-332211",
    address: "Zindabazar Main Road",
    city: "Sylhet",
    paymentMethod: "Cash on Delivery",
    deliveryCharge: 120,
    status: "Cancelled",
    createdAt: "3 days ago",
    note: "Customer requested cancellation before dispatch.",
    items: [
      {
        productId: "cl-105",
        title: "ক্যাজুয়াল কটন প্যান্ট",
        image:
          "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
        price: 790,
        quantity: 1,
        selectedAttributes: { size: "34", color: "Beige" },
      },
      {
        productId: "cl-104",
        title: "হুডি সোয়েটশার্ট",
        image:
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
        price: 999,
        quantity: 1,
        selectedAttributes: { size: "L", color: "Grey" },
      },
    ],
  },
];

const STATUS_STYLES: Record<
  SellerOrderStatus,
  { badge: string; icon: React.ReactNode }
> = {
  Pending: {
    badge: "bg-accentSoft text-cardAccent border border-cardAccent/30",
    icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  Processing: {
    badge: "bg-surface text-primary border border-borderLight",
    icon: <Truck className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  Delivered: {
    badge: "bg-primary/10 text-primary border border-primary/20",
    icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  Cancelled: {
    badge: "bg-surface text-textMuted border border-borderLight",
    icon: <XCircle className="h-3.5 w-3.5" aria-hidden="true" />,
  },
};

const getOrderTotal = (order: SellerOrder): number => {
  const itemsTotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return itemsTotal + order.deliveryCharge;
};

const formatAttributes = (attrs?: SellerOrderItem["selectedAttributes"]) => {
  if (!attrs) return null;
  const parts: string[] = [];
  if (attrs.size) parts.push(`Size: ${attrs.size}`);
  if (attrs.color) parts.push(`Color: ${attrs.color}`);
  if (attrs.unit) parts.push(`Unit: ${attrs.unit}`);
  return parts.length > 0 ? parts.join(" • ") : null;
};

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"All" | SellerOrderStatus>(
    "All",
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );

  const metrics = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === "Pending").length;
    const processing = orders.filter((o) => o.status === "Processing").length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    const activeRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + getOrderTotal(o), 0);

    return { total, pending, processing, delivered, activeRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q) ||
        order.items.some((item) => item.title.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = (orderId: string, nextStatus: SellerOrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order,
      ),
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            Order Fulfillment
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            Orders
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            Review customer orders, update fulfillment status, and inspect item
            variants and delivery details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/seller/products"
            className="inline-flex items-center justify-center rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            View Products
          </Link>
          <Link
            to="/seller/products/new"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Total Orders</p>
          <p className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            {metrics.total}
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Pending / Active</p>
          <p className="mt-1 text-xl font-extrabold text-cardAccent sm:text-2xl">
            {metrics.pending + metrics.processing}
          </p>
          <p className="mt-0.5 text-[11px] text-textMuted">
            {metrics.pending} pending • {metrics.processing} processing
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Delivered</p>
          <p className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            {metrics.delivered}
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Active Order Value</p>
          <p className="mt-1 text-xl font-extrabold text-cardAccent sm:text-2xl">
            ৳{metrics.activeRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order ID, customer, phone, city, or item..."
              aria-label="Search seller orders"
              className="w-full rounded-xl border border-borderLight bg-surface py-2 pl-9 pr-3.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ["All", "Pending", "Processing", "Delivered", "Cancelled"] as const
            ).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-cardAccent text-white"
                      : "border border-borderLight bg-surface text-primary hover:bg-accentSoft hover:text-cardAccent"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
        <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
          <h3 className="font-heading text-sm font-bold sm:text-base">
            Orders List ({filteredOrders.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-borderLight bg-surface text-[11px] font-bold uppercase tracking-wider text-textMuted">
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-borderLight">
              {filteredOrders.map((order) => {
                const totalAmount = getOrderTotal(order);
                const firstItem = order.items[0];
                const extraCount = Math.max(0, order.items.length - 1);
                const statusStyle = STATUS_STYLES[order.status];

                return (
                  <tr
                    key={order.id}
                    className="transition hover:bg-surface/60"
                  >
                    {/* Order ID & Date */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-bold text-primary">{order.id}</p>
                      <p className="text-[11px] text-textMuted">
                        {order.createdAt}
                      </p>
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-primary">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-textMuted">
                        {order.phone} • {order.city}
                      </p>
                    </td>

                    {/* Items Summary */}
                    <td className="max-w-60 px-4 py-3.5">
                      {firstItem ? (
                        <div className="flex items-center gap-2.5">
                          {firstItem.image && (
                            <img
                              src={firstItem.image}
                              alt={firstItem.title}
                              className="h-10 w-10 shrink-0 rounded-lg border border-borderLight bg-surface object-contain p-0.5"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-xs font-semibold text-primary">
                              {firstItem.title} × {firstItem.quantity}
                            </p>
                            <p className="text-[11px] text-textMuted">
                              {extraCount > 0
                                ? `+${extraCount} more item${extraCount > 1 ? "s" : ""}`
                                : formatAttributes(
                                    firstItem.selectedAttributes,
                                  ) || order.paymentMethod}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-textMuted">—</span>
                      )}
                    </td>

                    {/* Total Amount */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-extrabold text-cardAccent">
                        ৳{totalAmount.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-textMuted">
                        {order.paymentMethod}
                      </p>
                    </td>

                    {/* Status Badge + Quick Selector */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                        <span
                          className={`inline-flex w-fit items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${statusStyle.badge}`}
                        >
                          {statusStyle.icon}
                          <span>{order.status}</span>
                        </span>

                        <select
                          aria-label={`Update status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as SellerOrderStatus,
                            )
                          }
                          className="rounded-lg border border-borderLight bg-surface px-2 py-1 text-[11px] font-semibold text-primary focus:border-cardHeader focus:outline-none"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-borderLight bg-surface px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-textMuted sm:text-sm"
                  >
                    No orders match your current filter or search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-borderLight bg-surfaceCard shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
              <div>
                <p className="text-[11px] font-semibold text-white/80">
                  {selectedOrder.createdAt} • {selectedOrder.paymentMethod}
                </p>
                <h4 className="font-heading text-base font-bold">
                  Order {selectedOrder.id}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order details"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 p-1.5 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Customer & Delivery Info */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-borderLight bg-surface p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-textMuted">
                    Customer
                  </p>
                  <p className="mt-1 text-sm font-bold text-primary">
                    {selectedOrder.customerName}
                  </p>
                  <p className="text-xs text-textMuted">
                    {selectedOrder.phone}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-textMuted">
                    Delivery Address
                  </p>
                  <p className="mt-1 text-xs font-semibold text-primary">
                    {selectedOrder.address}
                  </p>
                  <p className="text-xs text-textMuted">{selectedOrder.city}</p>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <Package className="h-4 w-4 text-cardAccent" aria-hidden="true" />
                  <span>Order Items ({selectedOrder.items.length})</span>
                </div>

                <div className="divide-y divide-borderLight rounded-xl border border-borderLight bg-surface">
                  {selectedOrder.items.map((item, idx) => {
                    const attrText = formatAttributes(item.selectedAttributes);
                    return (
                      <div
                        key={`${selectedOrder.id}-item-${idx}`}
                        className="flex items-center justify-between gap-3 p-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-12 w-12 shrink-0 rounded-lg border border-borderLight bg-surfaceCard object-contain p-1"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-xs font-bold text-primary sm:text-sm">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-textMuted">
                              ID: {item.productId} • Qty: {item.quantity} × ৳
                              {item.price.toLocaleString()}
                            </p>
                            {attrText && (
                              <p className="mt-0.5 text-[11px] font-semibold text-cardAccent">
                                {attrText}
                              </p>
                            )}
                          </div>
                        </div>

                        <span className="shrink-0 text-xs font-extrabold text-primary sm:text-sm">
                          ৳{(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedOrder.note && (
                <div className="rounded-xl border border-borderLight bg-accentSoft/50 px-4 py-3 text-xs text-primary">
                  <span className="font-bold">Customer Note: </span>
                  {selectedOrder.note}
                </div>
              )}

              {/* Totals & Status Update */}
              <div className="flex flex-col justify-between gap-4 border-t border-borderLight pt-4 sm:flex-row sm:items-center">
                <div className="space-y-1 text-xs">
                  <p className="text-textMuted">
                    Delivery Charge:{" "}
                    <span className="font-semibold text-primary">
                      ৳{selectedOrder.deliveryCharge}
                    </span>
                  </p>
                  <p className="text-sm font-extrabold text-cardAccent">
                    Grand Total: ৳{getOrderTotal(selectedOrder).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="modal-order-status"
                    className="text-xs font-bold text-primary"
                  >
                    Status:
                  </label>
                  <select
                    id="modal-order-status"
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selectedOrder.id,
                        e.target.value as SellerOrderStatus,
                      )
                    }
                    className="rounded-xl border border-borderLight bg-surface px-3 py-2 text-xs font-bold text-primary focus:border-cardHeader focus:outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;