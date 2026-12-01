import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCartDrawer } from "../../features/cartdower/useCartDrawer";
import { useCartItem } from "../../features/cartItem/useCartItem";

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { isOpen, closeCartDrawer } = useCartDrawer();
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCartItem();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCartDrawer();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCartDrawer]);

  const handleCheckout = () => {
    closeCartDrawer();
    navigate("/checkout");
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        onClick={closeCartDrawer}
        className="fixed inset-0 bg-primary/45 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-borderLight bg-surfaceCard shadow-xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between bg-cardHeader px-5 py-4 text-white">
          <div>
            <h2 className="font-heading text-base font-bold sm:text-lg">
              Your Cart
            </h2>
            <p className="text-xs text-white/80">Total items: {totalItems}</p>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close cart"
            className="rounded-lg border border-white/25 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/15"
          >
            ✕
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-surface p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-borderLight bg-surfaceCard p-8 text-center">
              <p className="font-heading text-base font-bold text-primary">
                Your cart is currently empty
              </p>
              <p className="mt-1 text-xs text-textMuted sm:text-sm">
                Select products and add them to your cart to get started.
              </p>
              <button
                type="button"
                onClick={closeCartDrawer}
                className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice = item.product.discountPrice ?? item.product.price;
              const lineTotal = unitPrice * item.quantity;
              const maxStock = Math.max(1, item.product.stock);

              return (
                <div
                  key={item.cartItemId}
                  className="flex gap-3 rounded-xl border border-borderLight bg-surfaceCard p-3 shadow-2xs"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="h-20 w-20 shrink-0 rounded-lg border border-borderLight bg-surface object-contain p-1"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 font-heading text-sm font-bold text-primary">
                          {item.product.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.product.title}`}
                          title="Remove item"
                          className="rounded-md p-1 text-textMuted transition hover:bg-accentSoft hover:text-cardAccent"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                          </svg>
                        </button>
                      </div>

                      {/* Selected Variant (Size or Unit only) */}
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {item.selectedAttributes.size && (
                          <span className="rounded bg-accentSoft px-2 py-0.5 text-[11px] font-bold text-cardAccent">
                            Size: {item.selectedAttributes.size}
                          </span>
                        )}
                        {item.selectedAttributes.unit && (
                          <span className="rounded bg-accentSoft px-2 py-0.5 text-[11px] font-semibold text-cardAccent">
                            Unit: {item.selectedAttributes.unit}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="inline-flex items-center rounded-lg border border-borderLight bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.cartItemId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-2 py-0.5 text-xs font-bold text-primary hover:bg-accentSoft"
                        >
                          -
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold text-primary">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= maxStock}
                          onClick={() =>
                            updateQuantity(item.cartItemId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-2 py-0.5 text-xs font-bold text-primary hover:bg-accentSoft disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-cardAccent">
                        ৳{lineTotal}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="border-t border-borderLight bg-surfaceCard p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-textMuted">Subtotal</span>
              <span className="text-lg font-extrabold text-cardAccent">
                ৳{subtotal}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={clearCart}
                className="col-span-1 rounded-xl border border-borderLight bg-surface px-3 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="col-span-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;