import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Product, SelectedAttributes } from "../../../types/product";
import ProductJson from "../../../data/product.json";
import { useCartItem } from "../../../features/cartItem/useCartItem";
import { useCartDrawer } from "../../../features/cartdower/useCartDrawer";

interface ProductsProps {
  products?: Product[];
  onViewDetails?: (product: Product) => void;
  onAddToCart?: (
    product: Product,
    quantity: number,
    selectedAttributes: SelectedAttributes,
  ) => void;
  openDrawerOnAdd?: boolean;
}

interface ProductAttributeSelection {
  [productId: string]: string;
}

const ITEMS_PER_PAGE = 12;

const SAMPLE_PRODUCTS = ProductJson as Product[];

export const Products: React.FC<ProductsProps> = ({
  products = SAMPLE_PRODUCTS,
  onViewDetails,
  onAddToCart,
  openDrawerOnAdd = false,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [selectedSizes, setSelectedSizes] = useState<ProductAttributeSelection>(
    {},
  );
  const [selectedUnits, setSelectedUnits] = useState<ProductAttributeSelection>(
    {},
  );
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const navigate = useNavigate();
  const { addToCart } = useCartItem();
  const { openCartDrawer } = useCartDrawer();

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return products;

    return products.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query),
    );
  }, [products, searchQuery]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const safeCurrentPage = Math.min(currentPage, Math.max(1, totalPages));

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, safeCurrentPage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to page 1 when searching
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const section = document.getElementById("products");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const commitAddToCart = (
    product: Product,
    quantity: number,
    selectedAttributes: SelectedAttributes,
  ) => {
    addToCart(product, quantity, selectedAttributes);
    onAddToCart?.(product, quantity, selectedAttributes);
    if (openDrawerOnAdd) {
      openCartDrawer();
    }
  };

  const handleAdd = (product: Product) => {
    if (product.stock <= 0) return;

    if (product.categoryType === "clothing") {
      const size = selectedSizes[product.id];
      if (!size) {
        setAlertMessage(
          `Please select a size before adding "${product.title}" to the cart.`,
        );
        return;
      }

      commitAddToCart(product, 1, { size });
      setAlertMessage(`"${product.title}" (Size: ${size}) added to cart.`);
      return;
    }

    const unit = selectedUnits[product.id] ?? product.unitOptions?.[0];
    commitAddToCart(product, 1, unit ? { unit } : {});
    setAlertMessage(
      `"${product.title}"${unit ? ` (${unit})` : ""} added to cart.`,
    );
  };

  const handleOpenDetails = (product: Product) => {
    onViewDetails?.(product);
    navigate(`/products/${product.id}`, { state: { product } });
  };

  return (
    <section id="products" className="bg-surface py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Section Header & Search */}
        <div className="flex flex-col justify-between gap-3 border-b border-borderLight pb-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-heading text-xl font-bold text-primary sm:text-2xl">
              Our Products
            </h1>
            <p className="mt-0.5 text-xs text-textMuted sm:text-sm">
              Choose your apparel size or select the weight/unit for fruits and
              other items.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-lg border border-borderLight bg-surfaceCard py-2 pl-3.5 pr-9 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-textMuted hover:text-primary"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Status / Validation Notice */}
        {alertMessage && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between rounded-xl border border-cardBody/50 bg-accentSoft px-3.5 py-2.5 text-xs font-medium text-cardAccent sm:text-sm"
          >
            <span>{alertMessage}</span>
            <button
              type="button"
              onClick={() => setAlertMessage(null)}
              className="ml-3 text-xs font-bold underline"
            >
              Close
            </button>
          </div>
        )}

        {/* Products Grid: 2 cols on mobile, 4 cols on large screens */}
        {paginatedProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-borderLight bg-surfaceCard p-8 text-center">
            <p className="text-sm font-medium text-textMuted">
              No products found matching your search.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {paginatedProducts.map((product) => {
                const isClothing = product.categoryType === "clothing";
                const finalPrice = product.discountPrice ?? product.price;
                const chosenSize = selectedSizes[product.id];
                const chosenUnit =
                  selectedUnits[product.id] ?? product.unitOptions?.[0];
                const isOutOfStock = product.stock <= 0;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-borderLight bg-surfaceCard shadow-xs transition hover:border-cardHeader"
                  >
                    <div>
                      {/* Product Image */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenDetails(product)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleOpenDetails(product);
                          }
                        }}
                        className="group relative h-44 w-full cursor-pointer overflow-hidden bg-surface sm:h-52"
                      >
                        {/* Primary image */}
                        <img
                          src={product.image[0]}
                          alt={product.title}
                          className="h-full w-full object-contain p-1.5 transition duration-300 group-hover:scale-105 group-hover:opacity-0"
                        />

                        {/* Secondary image on hover */}
                        {product.image[1] && (
                          <img
                            src={product.image[1]}
                            alt={product.title}
                            className="absolute inset-0 h-full w-full object-contain p-1.5 opacity-0 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                          />
                        )}
                      </div>

                      {/* Compact Card Body */}
                      <div className="p-3 sm:p-3.5">
                        <h2
                          onClick={() => handleOpenDetails(product)}
                          className="line-clamp-1 cursor-pointer font-heading text-sm font-bold text-primary transition hover:text-cardAccent sm:text-base"
                        >
                          {product.title}
                        </h2>

                        <div className="mt-1 flex items-baseline gap-1.5">
                          <span className="text-sm font-extrabold text-cardAccent sm:text-base">
                            ৳{finalPrice}
                          </span>
                          {product.discountPrice && (
                            <span className="text-[11px] text-textMuted line-through">
                              ৳{product.price}
                            </span>
                          )}
                        </div>

                        {/* Dynamic Attributes: Clothing -> Size only | Fruit/Other -> Unit (No Size) */}
                        {isClothing
                          ? product.sizes &&
                            product.sizes.length > 0 && (
                              <div className="mt-2.5">
                                <span className="block text-[11px] font-semibold text-textMuted">
                                  Size:
                                </span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {product.sizes.map((size: string) => {
                                    const selected = chosenSize === size;
                                    return (
                                      <button
                                        key={size}
                                        type="button"
                                        disabled={isOutOfStock}
                                        onClick={() =>
                                          setSelectedSizes((prev) => ({
                                            ...prev,
                                            [product.id]: size,
                                          }))
                                        }
                                        className={`rounded px-2 py-0.5 text-[11px] font-bold transition disabled:opacity-50 ${
                                          selected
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
                          : product.unitOptions &&
                            product.unitOptions.length > 0 && (
                              <div className="mt-2.5">
                                <span className="block text-[11px] font-semibold text-textMuted">
                                  Unit:
                                </span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {product.unitOptions.map((unit: string) => {
                                    const selected = chosenUnit === unit;
                                    return (
                                      <button
                                        key={unit}
                                        type="button"
                                        disabled={isOutOfStock}
                                        onClick={() =>
                                          setSelectedUnits((prev) => ({
                                            ...prev,
                                            [product.id]: unit,
                                          }))
                                        }
                                        className={`rounded px-2 py-0.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                                          selected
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
                            )}
                      </div>
                    </div>

                    {/* Full-width Add to Cart Button */}
                    <div className="border-t border-borderLight bg-surface/60 p-2.5 sm:p-3">
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => handleAdd(product)}
                        className="w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primaryHover disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                      >
                        {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Controls: Shown only when there are more than 12 products */}
            {filteredProducts.length > ITEMS_PER_PAGE && (
              <nav
                aria-label="Product pagination"
                className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-borderLight pt-6"
              >
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => handlePageChange(safeCurrentPage - 1)}
                  aria-label="Previous page"
                  className="rounded-lg border border-borderLight bg-surfaceCard px-3.5 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  ←
                </button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, index) => {
                    const page = index + 1;
                    const isActive = page === safeCurrentPage;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        aria-current={isActive ? "page" : undefined}
                        className={`h-9 min-w-9 rounded-lg px-2.5 text-xs font-bold transition sm:text-sm ${
                          isActive
                            ? "bg-cardAccent text-white"
                            : "border border-borderLight bg-surfaceCard text-primary hover:border-cardHeader hover:bg-accentSoft"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => handlePageChange(safeCurrentPage + 1)}
                  aria-label="Next page"
                  className="rounded-lg border border-borderLight bg-surfaceCard px-3.5 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  →
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Products;