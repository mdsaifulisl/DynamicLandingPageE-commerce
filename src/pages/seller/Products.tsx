/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import ProductJson from "../../data/product.json";
import type { Product } from "../../types/product";

const INITIAL_PRODUCTS = ProductJson as Product[];

interface ProductsLocationState {
  newProduct?: Product;
  updatedProduct?: Product;
}

export const Products: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = (location.state as ProductsLocationState | null) ?? null;

  const [productList, setProductList] = useState<Product[]>(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<
    "all" | "in-stock" | "low-stock" | "out-of-stock"
  >("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!navState?.newProduct && !navState?.updatedProduct) return;

    setProductList((prev) => {
      if (navState.updatedProduct) {
        const updated = navState.updatedProduct;
        const exists = prev.some((item) => item.id === updated.id);
        return exists
          ? prev.map((item) => (item.id === updated.id ? updated : item))
          : [updated, ...prev];
      }

      if (navState.newProduct) {
        const created = navState.newProduct;
        const exists = prev.some((item) => item.id === created.id);
        return exists
          ? prev.map((item) => (item.id === created.id ? created : item))
          : [created, ...prev];
      }

      return prev;
    });

    navigate(location.pathname, { replace: true, state: null });
  }, [navState, navigate, location.pathname]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of productList) {
      if (item.categoryLabel) {
        map.set(item.categoryLabel, item.categoryLabel);
      }
    }
    return Array.from(map.values());
  }, [productList]);

  const metrics = useMemo(() => {
    const total = productList.length;
    const totalUnits = productList.reduce(
      (sum, item) => sum + Math.max(0, item.stock ?? 0),
      0,
    );
    const lowStock = productList.filter(
      (item) => (item.stock ?? 0) > 0 && (item.stock ?? 0) <= 10,
    ).length;
    const outOfStock = productList.filter(
      (item) => (item.stock ?? 0) <= 0,
    ).length;

    return { total, totalUnits, lowStock, outOfStock };
  }, [productList]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return productList.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "all" || item.categoryLabel === categoryFilter;

      const stock = item.stock ?? 0;
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "out-of-stock" && stock <= 0) ||
        (stockFilter === "low-stock" && stock > 0 && stock <= 10) ||
        (stockFilter === "in-stock" && stock > 10);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [productList, searchQuery, categoryFilter, stockFilter]);

  const handleAdjustStock = (productId: string, delta: number) => {
    setProductList((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const nextStock = Math.max(0, (item.stock ?? 0) + delta);
        return { ...item, stock: nextStock };
      }),
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProductList((prev) => prev.filter((item) => item.id !== productId));
    if (selectedProduct?.id === productId) {
      setSelectedProduct(null);
    }
  };

  const handleEditProduct = (product: Product) => {
    navigate("/seller/products/new", {
      state: { editProduct: product },
    });
  };

  const getStockBadge = (stock: number) => {
    if (stock <= 0) {
      return {
        label: "Out of Stock",
        className: "bg-surface text-textMuted border border-borderLight",
      };
    }
    if (stock <= 10) {
      return {
        label: `Low (${stock})`,
        className: "bg-accentSoft text-cardAccent border border-cardAccent/30",
      };
    }
    return {
      label: `In Stock (${stock})`,
      className: "bg-primary/10 text-primary border border-primary/20",
    };
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            Inventory & Catalog
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            Products
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            View product pricing, sizes, colors, gallery count, and live stock
            levels.
          </p>
        </div>

        <Link
          to="/seller/products/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Total Products</p>
          <p className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            {metrics.total}
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Total Stock</p>
          <p className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            {metrics.totalUnits}
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Low Stock (≤10)</p>
          <p className="mt-1 text-xl font-extrabold text-cardAccent sm:text-2xl">
            {metrics.lowStock}
          </p>
        </div>

        <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
          <p className="text-xs font-medium text-textMuted">Out of Stock</p>
          <p className="mt-1 text-xl font-extrabold text-textMuted sm:text-2xl">
            {metrics.outOfStock}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-borderLight bg-surfaceCard p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-textMuted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, ID (e.g. cl-115), or category..."
              aria-label="Search seller products"
              className="w-full rounded-xl border border-borderLight bg-surface py-2 pl-9 pr-3.5 text-xs text-primary placeholder:text-textMuted focus:border-cardHeader focus:outline-none sm:text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs font-medium text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 md:col-span-4 md:justify-end">
            {(
              [
                { key: "all", label: "All" },
                { key: "in-stock", label: "In Stock" },
                { key: "low-stock", label: "Low" },
                { key: "out-of-stock", label: "Out" },
              ] as const
            ).map((tab) => {
              const active = stockFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStockFilter(tab.key)}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-cardAccent text-white"
                      : "border border-borderLight bg-surface text-primary hover:bg-accentSoft hover:text-cardAccent"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
        <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
          <h3 className="font-heading text-sm font-bold sm:text-base">
            Product Catalog ({filteredProducts.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-borderLight bg-surface text-[11px] font-bold uppercase tracking-wider text-textMuted">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Variants</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-borderLight">
              {filteredProducts.map((product) => {
                const thumb = Array.isArray(product.image)
                  ? product.image[0]
                  : product.image;
                const badge = getStockBadge(product.stock ?? 0);
                const variantTags =
                  product.categoryType === "clothing"
                    ? [...(product.sizes ?? []), ...(product.colors ?? [])]
                    : (product.unitOptions ?? []);

                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-surface/60"
                  >
                    {/* Product Info */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-borderLight bg-surface p-1">
                          {thumb && (
                            <img
                              src={thumb}
                              alt={product.title}
                              className="h-full w-full object-contain"
                            />
                          )}
                          {Array.isArray(product.image) &&
                            product.image.length > 1 && (
                              <span className="absolute bottom-0.5 right-0.5 rounded bg-primary/85 px-1 text-[9px] font-bold text-white">
                                +{product.image.length - 1}
                              </span>
                            )}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-bold text-primary">
                            {product.title}
                          </p>
                          <p className="text-[11px] text-textMuted">
                            ID: {product.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-semibold text-primary">
                        {product.categoryLabel}
                      </p>
                      <p className="text-[11px] capitalize text-textMuted">
                        {product.categoryType}
                      </p>
                    </td>

                    {/* Price */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="font-extrabold text-cardAccent">
                        ৳
                        {(
                          product.discountPrice ?? product.price
                        ).toLocaleString()}
                      </p>
                      {product.discountPrice !== undefined && (
                        <p className="text-[11px] text-textMuted line-through">
                          ৳{product.price.toLocaleString()}
                        </p>
                      )}
                    </td>

                    {/* Sizes / Colors / Units */}
                    <td className="max-w-48 px-4 py-3.5">
                      {variantTags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {variantTags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-borderLight bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                            >
                              {tag}
                            </span>
                          ))}
                          {variantTags.length > 4 && (
                            <span className="rounded-md bg-accentSoft px-1.5 py-0.5 text-[10px] font-bold text-cardAccent">
                              +{variantTags.length - 4}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-textMuted">—</span>
                      )}
                    </td>

                    {/* Stock Controls */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <div className="inline-flex items-center rounded-lg border border-borderLight bg-surface">
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(product.id, -1)}
                            disabled={(product.stock ?? 0) <= 0}
                            aria-label={`Decrease stock for ${product.title}`}
                            className="px-2 py-0.5 text-xs font-bold text-primary transition hover:bg-accentSoft disabled:opacity-40"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdjustStock(product.id, 1)}
                            aria-label={`Increase stock for ${product.title}`}
                            className="px-2 py-0.5 text-xs font-bold text-primary transition hover:bg-accentSoft"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-borderLight bg-surface px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEditProduct(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-borderLight bg-surface px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-borderLight bg-surface px-2.5 py-1.5 text-xs font-semibold text-cardAccent transition hover:bg-accentSoft"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-textMuted sm:text-sm"
                  >
                    No products match your current search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Preview Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-borderLight bg-surfaceCard shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-cardHeader px-5 py-3.5 text-white">
              <div>
                <p className="text-[11px] font-semibold text-white/80">
                  {selectedProduct.id} • {selectedProduct.categoryLabel}
                </p>
                <h4 className="font-heading text-base font-bold">
                  {selectedProduct.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close preview"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 p-1.5 text-white hover:bg-white/15"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* Gallery Thumbnails */}
              {Array.isArray(selectedProduct.image) &&
                selectedProduct.image.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5">
                    {selectedProduct.image.map((imgUrl, idx) => (
                      <div
                        key={`${selectedProduct.id}-img-${idx}`}
                        className="h-28 overflow-hidden rounded-xl border border-borderLight bg-surface p-2"
                      >
                        <img
                          src={imgUrl}
                          alt={`${selectedProduct.title} ${idx + 1}`}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ))}
                  </div>
                )}

              <div className="flex items-baseline gap-2.5">
                <span className="text-xl font-extrabold text-cardAccent">
                  ৳
                  {(
                    selectedProduct.discountPrice ?? selectedProduct.price
                  ).toLocaleString()}
                </span>
                {selectedProduct.discountPrice !== undefined && (
                  <span className="text-sm text-textMuted line-through">
                    ৳{selectedProduct.price.toLocaleString()}
                  </span>
                )}
                <span className="ml-auto text-xs font-semibold text-primary">
                  Stock: {selectedProduct.stock}
                </span>
              </div>

              {selectedProduct.description && (
                <p className="text-xs leading-relaxed text-textMuted sm:text-sm">
                  {selectedProduct.description}
                </p>
              )}

              {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-primary">
                    Sizes:{" "}
                  </span>
                  <span className="text-xs text-textMuted">
                    {selectedProduct.sizes.join(", ")}
                  </span>
                </div>
              )}

              {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-primary">
                    Colors:{" "}
                  </span>
                  <span className="text-xs text-textMuted">
                    {selectedProduct.colors.join(", ")}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;