/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { Product, SelectedAttributes } from "../../types/product";
import ProductJson from "../../data/product.json";
import { useCartItem } from "../../features/cartItem/useCartItem";
import { useCartDrawer } from "../../features/cartdower/useCartDrawer";

interface ProductDetailsProps {
  products?: Product[];
  onAddToCart?: (
    product: Product,
    quantity: number,
    selectedAttributes: SelectedAttributes,
  ) => void;
  openDrawerOnAdd?: boolean;
}

const FALLBACK_PRODUCTS = ProductJson as Product[];

interface LocationState {
  product?: Product;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  products = FALLBACK_PRODUCTS,
  onAddToCart,
  openDrawerOnAdd = false,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const { addToCart } = useCartItem();
  const { openCartDrawer } = useCartDrawer();

  const product = useMemo(() => {
    if (state?.product && (!id || state.product.id === id)) {
      return state.product;
    }
    return products.find((item) => item.id === id);
  }, [state?.product, id, products]);

  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedUnit, setSelectedUnit] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [zoomState, setZoomState] = useState<{
    active: boolean;
    x: number;
    y: number;
  }>({
    active: false,
    x: 50,
    y: 50,
  });

  useEffect(() => {
    if (!product) return;
    setSelectedSize("");
    setSelectedUnit(product.unitOptions?.[0] ?? "");
    setQuantity(1);
    setFeedback(null);
  }, [product]);

  if (!product) {
    return (
      <section className="min-h-[70vh] bg-surface py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-borderLight bg-surfaceCard p-8 text-center shadow-xs">
            <h1 className="font-heading text-xl font-bold text-primary">
              Product Not Found
            </h1>
            <p className="mt-2 text-sm text-textMuted">
              The product you are looking for may have been removed or the link
              is invalid.
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primaryHover"
            >
              ← Back to Products
            </button>
          </div>
        </div>
      </section>
    );
  }

  const isClothing = product.categoryType === "clothing";
  const isOutOfStock = product.stock <= 0;
  const finalPrice = product.discountPrice ?? product.price;
  const maxQty = Math.max(1, product.stock);

  const handleQtyChange = (delta: number) => {
    setQuantity((prev) => Math.min(Math.max(1, prev + delta), maxQty));
  };

  const commitAdd = (
    qty: number,
    selectedAttributes: SelectedAttributes,
  ) => {
    addToCart(product, qty, selectedAttributes);
    onAddToCart?.(product, qty, selectedAttributes);
    if (openDrawerOnAdd) {
      openCartDrawer();
    }
  };

  const handleAdd = () => {
    if (isOutOfStock) return;

    if (isClothing) {
      if (!selectedSize) {
        setFeedback("Please select a size before adding this item to the cart.");
        return;
      }

      commitAdd(quantity, { size: selectedSize });
      setFeedback(
        `"${product.title}" (Size: ${selectedSize}, Qty: ${quantity}) added to cart.`,
      );
      return;
    }

    const attrs: SelectedAttributes = selectedUnit ? { unit: selectedUnit } : {};
    commitAdd(quantity, attrs);
    setFeedback(
      `"${product.title}"${selectedUnit ? ` (${selectedUnit})` : ""} × ${quantity} added to cart.`,
    );
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomState({
      active: true,
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const handleMouseLeave = () => {
    setZoomState((prev) => ({ ...prev, active: false }));
  };

  return (
    <section className="bg-surface py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-1.5 rounded-lg border border-borderLight bg-surfaceCard px-3.5 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
        >
          <span>←</span>
          <span>Go Back</span>
        </button>

        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          {/* Top Accent Bar */}
          <div className="flex items-center justify-between bg-cardHeader px-5 py-2.5 text-xs font-semibold text-white sm:px-6">
            <span>{product.categoryLabel}</span>
            <span className="rounded bg-cardAccent px-2.5 py-0.5 text-white">
              {isOutOfStock ? "Out of Stock" : "In Stock"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 p-5 sm:p-7 md:grid-cols-2 lg:gap-10">
            {/* Left: Magnifying Glass Zoom Image */}
            <div
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative flex h-80 w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-xl border border-borderLight bg-surface p-4 sm:h-96"
            >
              <img
                src={product.image[0]}
                alt={product.title}
                style={{
                  transformOrigin: `${zoomState.x}% ${zoomState.y}%`,
                  transform: zoomState.active ? "scale(2.1)" : "scale(1)",
                }}
                className="max-h-full w-full object-contain transition-transform duration-150 ease-out"
              />
            </div>

            {/* Right: Product Info & Dynamic Options */}
            <div className="flex flex-col justify-between">
              <div>
                <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
                  {product.title}
                </h1>

                {/* Price */}
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-cardAccent sm:text-3xl">
                    ৳{finalPrice}
                  </span>
                  {product.discountPrice && (
                    <span className="text-sm text-textMuted line-through sm:text-base">
                      ৳{product.price}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="mt-4 text-sm leading-relaxed text-textMuted sm:text-base">
                  {product.description}
                </p>

                {/* Dynamic Attributes: clothing -> Size only | fruit/other -> Unit (No Size) */}
                {isClothing ? (
                  product.sizes &&
                  product.sizes.length > 0 && (
                    <div className="mt-6 border-t border-borderLight pt-5">
                      <span className="block text-xs font-semibold text-primary sm:text-sm">
                        Select Size:
                      </span>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {product.sizes.map((size: string) => {
                          const isSelected = selectedSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() => {
                                setSelectedSize(size);
                                setFeedback(null);
                              }}
                              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 sm:text-sm ${
                                isSelected
                                  ? "bg-cardAccent text-white"
                                  : "border border-borderLight bg-surface text-primary hover:border-cardHeader hover:bg-accentSoft"
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )
                ) : (
                  product.unitOptions &&
                  product.unitOptions.length > 0 && (
                    <div className="mt-6 border-t border-borderLight pt-5">
                      <span className="block text-xs font-semibold text-primary sm:text-sm">
                        Select Unit / Weight:
                      </span>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {product.unitOptions.map((unit: string) => {
                          const isSelected = selectedUnit === unit;
                          return (
                            <button
                              key={unit}
                              type="button"
                              disabled={isOutOfStock}
                              onClick={() => {
                                setSelectedUnit(unit);
                                setFeedback(null);
                              }}
                              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 sm:text-sm ${
                                isSelected
                                  ? "bg-cardAccent text-white"
                                  : "border border-borderLight bg-surface text-primary hover:border-cardHeader hover:bg-accentSoft"
                              }`}
                            >
                              {unit}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )
                )}

                {/* Quantity Selector */}
                <div className="mt-6 flex items-center justify-between border-t border-borderLight pt-5">
                  <span className="text-xs font-semibold text-primary sm:text-sm">
                    Quantity:
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-borderLight bg-surface">
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1}
                      onClick={() => handleQtyChange(-1)}
                      aria-label="Decrease quantity"
                      className="px-3.5 py-1.5 text-base font-bold text-primary transition hover:bg-accentSoft disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="min-w-10 text-center text-sm font-bold text-primary">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity >= maxQty}
                      onClick={() => handleQtyChange(1)}
                      aria-label="Increase quantity"
                      className="px-3.5 py-1.5 text-base font-bold text-primary transition hover:bg-accentSoft disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Feedback Message */}
                {feedback && (
                  <div
                    role="status"
                    className="mt-4 rounded-xl border border-cardBody/50 bg-accentSoft px-4 py-3 text-xs font-medium text-cardAccent sm:text-sm"
                  >
                    {feedback}
                  </div>
                )}
              </div>

              {/* Add to Cart CTA */}
              <div className="mt-7 border-t border-borderLight pt-5">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAdd}
                  className="w-full rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-45 sm:text-base"
                >
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetails;