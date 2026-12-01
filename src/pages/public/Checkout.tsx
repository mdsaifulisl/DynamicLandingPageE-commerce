import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartItem, type CartItem } from "../../features/cartItem/useCartItem";

type DeliveryZone = "inside_dhaka" | "outside_dhaka";
type PaymentMethod = "cod" | "bkash" | "nagad";

interface CheckoutFormState {
  fullName: string;
  phone: string;
  deliveryZone: DeliveryZone;
  address: string;
  note: string;
  paymentMethod: PaymentMethod;
}

interface OrderConfirmation {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  itemCount: number;
}

const DELIVERY_FEE: Record<DeliveryZone, number> = {
  inside_dhaka: 60,
  outside_dhaka: 120,
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery (COD)",
  bkash: "bKash",
  nagad: "Nagad",
};

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, totalItems, subtotal, clearCart } = useCartItem();

  const [form, setForm] = useState<CheckoutFormState>({
    fullName: "",
    phone: "",
    deliveryZone: "inside_dhaka",
    address: "",
    note: "",
    paymentMethod: "cod",
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(
    null,
  );

  const { deliveryFee, grandTotal } = useMemo(() => {
    const fee = items.length > 0 ? DELIVERY_FEE[form.deliveryZone] : 0;
    return {
      deliveryFee: fee,
      grandTotal: subtotal + fee,
    };
  }, [items.length, form.deliveryZone, subtotal]);

  const handleFieldChange = <K extends keyof CheckoutFormState>(
    field: K,
    value: CheckoutFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (items.length === 0) {
      setErrorMessage("Please add at least one item to your cart before ordering.");
      return;
    }

    if (!form.fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const normalizedPhone = form.phone.trim();
    if (!normalizedPhone || normalizedPhone.length < 10) {
      setErrorMessage("Please enter a valid mobile number.");
      return;
    }

    if (!form.address.trim()) {
      setErrorMessage("Please enter your complete delivery address.");
      return;
    }

    const generatedOrderId = `ORD-${Date.now().toString().slice(-6)}`;

    setConfirmedOrder({
      orderId: generatedOrderId,
      customerName: form.fullName.trim(),
      phone: normalizedPhone,
      address: form.address.trim(),
      paymentMethod: form.paymentMethod,
      totalAmount: grandTotal,
      itemCount: totalItems,
    });

    clearCart();
  };

  if (confirmedOrder) {
    return (
      <section className="min-h-[75vh] bg-surface py-10 sm:py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="bg-cardHeader px-6 py-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Order Placed Successfully
              </p>
              <h1 className="mt-0.5 font-heading text-xl font-bold sm:text-2xl">
                Thank you, {confirmedOrder.customerName}!
              </h1>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-sm text-textMuted">
                Your order has been received. Our team will contact you shortly
                to confirm delivery.
              </p>

              <div className="mt-6 space-y-3 rounded-xl border border-borderLight bg-surface p-4 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-textMuted">Order ID:</span>
                  <span className="font-bold text-primary">
                    {confirmedOrder.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-textMuted">Phone Number:</span>
                  <span className="font-semibold text-primary">
                    {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="shrink-0 text-textMuted">Address:</span>
                  <span className="text-right font-semibold text-primary">
                    {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-textMuted">Payment Method:</span>
                  <span className="font-semibold text-primary">
                    {PAYMENT_LABELS[confirmedOrder.paymentMethod]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-textMuted">Total Items:</span>
                  <span className="font-semibold text-primary">
                    {confirmedOrder.itemCount}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-borderLight pt-3">
                  <span className="font-semibold text-primary">
                    Total Payable:
                  </span>
                  <span className="text-base font-extrabold text-cardAccent sm:text-lg">
                    ৳{confirmedOrder.totalAmount}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-6 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primaryHover"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="min-h-[70vh] bg-surface py-12">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-borderLight bg-surfaceCard p-8 text-center shadow-xs">
            <h1 className="font-heading text-xl font-bold text-primary sm:text-2xl">
              Your cart is empty
            </h1>
            <p className="mt-2 text-xs text-textMuted sm:text-sm">
              Add products to your cart before proceeding to checkout.
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primaryHover"
            >
              ← Browse Products
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-surface py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between border-b border-borderLight pb-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
              Checkout
            </h1>
            <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
              Enter your delivery details and select a payment method to
              complete your order.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-borderLight bg-surfaceCard px-3.5 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
          >
            ← Go Back
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-cardAccent/40 bg-accentSoft px-4 py-3 text-xs font-semibold text-cardAccent sm:text-sm"
          >
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8"
        >
          {/* Left: Shipping & Payment Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Shipping Details */}
            <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
              <div className="bg-cardHeader px-5 py-3 text-sm font-bold text-white">
                Delivery Information
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold text-primary sm:text-sm"
                    >
                      Full Name *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) =>
                        handleFieldChange("fullName", e.target.value)
                      }
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold text-primary sm:text-sm"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        handleFieldChange("phone", e.target.value)
                      }
                      placeholder="01XXXXXXXXX"
                      className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                {/* Delivery Zone */}
                <div>
                  <span className="block text-xs font-semibold text-primary sm:text-sm">
                    Delivery Zone *
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange("deliveryZone", "inside_dhaka")
                      }
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition sm:text-sm ${
                        form.deliveryZone === "inside_dhaka"
                          ? "border-cardAccent bg-accentSoft text-cardAccent"
                          : "border-borderLight bg-surface text-primary hover:border-cardHeader"
                      }`}
                    >
                      <span>Inside Dhaka</span>
                      <span>৳{DELIVERY_FEE.inside_dhaka}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange("deliveryZone", "outside_dhaka")
                      }
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition sm:text-sm ${
                        form.deliveryZone === "outside_dhaka"
                          ? "border-cardAccent bg-accentSoft text-cardAccent"
                          : "border-borderLight bg-surface text-primary hover:border-cardHeader"
                      }`}
                    >
                      <span>Outside Dhaka</span>
                      <span>৳{DELIVERY_FEE.outside_dhaka}</span>
                    </button>
                  </div>
                </div>

                {/* Full Address */}
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-primary sm:text-sm"
                  >
                    Full Address *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    value={form.address}
                    onChange={(e) =>
                      handleFieldChange("address", e.target.value)
                    }
                    placeholder="House/Holding No., Road, Area, Thana & District"
                    className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                </div>

                {/* Optional Note */}
                <div>
                  <label
                    htmlFor="checkout-note"
                    className="block text-xs font-semibold text-primary sm:text-sm"
                  >
                    Order Note (Optional)
                  </label>
                  <input
                    id="checkout-note"
                    type="text"
                    value={form.note}
                    onChange={(e) => handleFieldChange("note", e.target.value)}
                    placeholder="Any special instructions for delivery"
                    className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
              <div className="bg-cardHeader px-5 py-3 text-sm font-bold text-white">
                Payment Method
              </div>

              <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-3 sm:p-6">
                {(["cod", "bkash", "nagad"] as PaymentMethod[]).map((method) => {
                  const active = form.paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => handleFieldChange("paymentMethod", method)}
                      className={`rounded-xl border px-3.5 py-3 text-center text-xs font-bold transition sm:text-sm ${
                        active
                          ? "border-cardAccent bg-accentSoft text-cardAccent"
                          : "border-borderLight bg-surface text-primary hover:border-cardHeader"
                      }`}
                    >
                      {PAYMENT_LABELS[method]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
              <div className="flex items-center justify-between bg-cardHeader px-5 py-3 text-sm font-bold text-white">
                <span>Order Summary</span>
                <span>
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {items.map((item: CartItem) => {
                    const unitPrice =
                      item.product.discountPrice ?? item.product.price;
                    const lineTotal = unitPrice * item.quantity;

                    return (
                      <div
                        key={item.cartItemId}
                        className="flex items-center justify-between gap-3 rounded-xl border border-borderLight bg-surface p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.product.image}
                            alt={item.product.title}
                            className="h-14 w-14 shrink-0 rounded-lg border border-borderLight bg-surfaceCard object-contain p-1"
                          />
                          <div className="min-w-0">
                            <h2 className="line-clamp-1 text-xs font-bold text-primary sm:text-sm">
                              {item.product.title}
                            </h2>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-textMuted">
                              <span>× {item.quantity}</span>
                              {item.selectedAttributes.size && (
                                <span className="rounded bg-accentSoft px-1.5 py-0.5 font-bold text-cardAccent">
                                  {item.selectedAttributes.size}
                                </span>
                              )}
                              {item.selectedAttributes.unit && (
                                <span className="rounded bg-accentSoft px-1.5 py-0.5 font-semibold text-cardAccent">
                                  {item.selectedAttributes.unit}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="shrink-0 text-xs font-extrabold text-cardAccent sm:text-sm">
                          ৳{lineTotal}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 space-y-2.5 border-t border-borderLight pt-4 text-xs sm:text-sm">
                  <div className="flex justify-between text-textMuted">
                    <span>Subtotal</span>
                    <span className="font-semibold text-primary">
                      ৳{subtotal}
                    </span>
                  </div>

                  <div className="flex justify-between text-textMuted">
                    <span>Delivery Charge</span>
                    <span className="font-semibold text-primary">
                      ৳{deliveryFee}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-borderLight pt-3">
                    <span className="font-bold text-primary">Grand Total</span>
                    <span className="text-lg font-extrabold text-cardAccent sm:text-xl">
                      ৳{grandTotal}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 w-full rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-primaryHover sm:text-base"
                >
                  Confirm Order
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Checkout;