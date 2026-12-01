/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ImagePlus, Star, Trash2, Upload } from "lucide-react";
import type { Product } from "../../types/product";

interface AddProductProps {
  initialProduct?: Product | null;
  onCreateProduct?: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
}

interface LocationState {
  editProduct?: Product;
}

const CATEGORY_PRESETS: Array<{
  categoryType: Product["categoryType"];
  categoryLabel: string;
  idPrefix: string;
}> = [
  { categoryType: "clothing", categoryLabel: "জামাকাপড়", idPrefix: "cl" },
  { categoryType: "fruit", categoryLabel: "ফলমূল", idPrefix: "fr" },
  { categoryType: "other", categoryLabel: "অন্যান্য", idPrefix: "ot" },
];

const TOP_SIZES = ["S", "M", "L", "XL", "XXL"];
const PANT_SIZES = ["28", "30", "32", "34", "36"];
const ALL_CLOTHING_SIZES = [...TOP_SIZES, ...PANT_SIZES];

const parseCommaList = (raw: string): string[] =>
  raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file data"));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("File read failed"));
    reader.readAsDataURL(file);
  });

export const AddProduct: React.FC<AddProductProps> = ({
  initialProduct,
  onCreateProduct,
  onUpdateProduct,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const editingProduct = initialProduct ?? state?.editProduct ?? null;
  const isEditing = Boolean(editingProduct);

  const [categoryType, setCategoryType] =
    useState<Product["categoryType"]>("clothing");
  const [categoryLabel, setCategoryLabel] = useState<string>("জামাকাপড়");
  const [id, setId] = useState<string>("cl-116");
  const [title, setTitle] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [discountPrice, setDiscountPrice] = useState<string>("");
  const [stock, setStock] = useState<string>("15");
  const [description, setDescription] = useState<string>("");

  // Multiple images (uploaded data URLs or external URLs)
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState<string>("");
  const [customSizeInput, setCustomSizeInput] = useState<string>("");

  // Clothing variants (supports both top sizes S-XXL and pant sizes 28-36)
  const [selectedSizes, setSelectedSizes] = useState<string[]>([
    "M",
    "L",
    "XL",
  ]);
  const [colorsInput, setColorsInput] = useState<string>("White, Beige");

  // Non-clothing unit options
  const [unitOptionsInput, setUnitOptionsInput] = useState<string>(
    "1 kg, 2 kg, 5 kg",
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedPreview, setSavedPreview] = useState<Product | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    setSavedPreview(null);

    if (!editingProduct) {
      setCategoryType("clothing");
      setCategoryLabel("জামাকাপড়");
      setId("cl-116");
      setTitle("");
      setPrice("");
      setDiscountPrice("");
      setStock("15");
      setDescription("");
      setImages([]);
      setImageUrlInput("");
      setCustomSizeInput("");
      setSelectedSizes(["M", "L", "XL"]);
      setColorsInput("White, Beige");
      setUnitOptionsInput("1 kg, 2 kg, 5 kg");
      return;
    }

    const existingImages = Array.isArray(editingProduct.image)
      ? editingProduct.image
      : editingProduct.image
        ? [editingProduct.image]
        : [];

    setCategoryType(editingProduct.categoryType);
    setCategoryLabel(editingProduct.categoryLabel);
    setId(editingProduct.id);
    setTitle(editingProduct.title);
    setPrice(String(editingProduct.price));
    setDiscountPrice(
      editingProduct.discountPrice !== undefined
        ? String(editingProduct.discountPrice)
        : "",
    );
    setStock(String(editingProduct.stock ?? 0));
    setDescription(editingProduct.description ?? "");
    setImages(existingImages);
    setImageUrlInput("");
    setCustomSizeInput("");
    setSelectedSizes(editingProduct.sizes ?? []);
    setColorsInput((editingProduct.colors ?? []).join(", "));
    setUnitOptionsInput((editingProduct.unitOptions ?? []).join(", "));
  }, [editingProduct]);

  const isClothing = categoryType === "clothing";
  const extraSizes = selectedSizes.filter(
    (sz) => !ALL_CLOTHING_SIZES.includes(sz),
  );

  const handleCategoryTypeChange = (nextType: Product["categoryType"]) => {
    setCategoryType(nextType);
    const preset = CATEGORY_PRESETS.find((item) => item.categoryType === nextType);
    if (preset) {
      setCategoryLabel(preset.categoryLabel);
      if (!isEditing) {
        setId((prevId) => {
          const suffix = prevId.split("-")[1] || "116";
          return `${preset.idPrefix}-${suffix}`;
        });
      }
    }
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size],
    );
  };

  const handleAddCustomSizes = () => {
    const parsed = parseCommaList(customSizeInput);
    if (parsed.length === 0) return;

    setSelectedSizes((prev) => {
      const next = new Set(prev);
      for (const sz of parsed) {
        next.add(sz);
      }
      return Array.from(next);
    });
    setCustomSizeInput("");
  };

  const handleFilesUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    setErrorMessage(null);
    try {
      const dataUrls = await Promise.all(files.map(readFileAsDataUrl));
      setImages((prev) => [...prev, ...dataUrls]);
    } catch {
      setErrorMessage("Could not read one or more selected image files.");
    } finally {
      e.target.value = "";
    }
  };

  const handleAddImageUrls = () => {
    const urls = parseCommaList(imageUrlInput);
    if (urls.length === 0) return;

    setImages((prev) => [...prev, ...urls]);
    setImageUrlInput("");
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSetPrimaryImage = (indexToPromote: number) => {
    if (indexToPromote <= 0 || indexToPromote >= images.length) return;
    setImages((prev) => {
      const target = prev[indexToPromote];
      const rest = prev.filter((_, idx) => idx !== indexToPromote);
      return [target, ...rest];
    });
  };

  const buildProductPayload = (): Product | null => {
    const trimmedId = id.trim();
    const trimmedTitle = title.trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericDiscount =
      discountPrice.trim() === "" ? undefined : Number(discountPrice);

    if (!trimmedId) {
      setErrorMessage("Please enter a product ID (e.g., cl-116).");
      return null;
    }
    if (!trimmedTitle) {
      setErrorMessage("Please enter a product title.");
      return null;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMessage("Please enter a valid regular price greater than 0.");
      return null;
    }
    if (
      numericDiscount !== undefined &&
      (!Number.isFinite(numericDiscount) || numericDiscount <= 0)
    ) {
      setErrorMessage("Discount price must be a positive number.");
      return null;
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      setErrorMessage("Please enter a valid stock quantity (0 or more).");
      return null;
    }

    const pendingUrls = parseCommaList(imageUrlInput);
    const finalImages = [...images, ...pendingUrls];

    if (finalImages.length === 0) {
      setErrorMessage("Please upload at least one image or add an image URL.");
      return null;
    }

    const product: Product = {
      id: trimmedId,
      title: trimmedTitle,
      price: numericPrice,
      ...(numericDiscount !== undefined ? { discountPrice: numericDiscount } : {}),
      categoryType,
      categoryLabel: categoryLabel.trim() || "জামাকাপড়",
      image: finalImages,
      description: description.trim(),
      stock: Math.floor(numericStock),
      ...(isClothing
        ? {
            sizes: selectedSizes,
            colors: parseCommaList(colorsInput),
          }
        : {
            unitOptions: parseCommaList(unitOptionsInput),
          }),
    };

    return product;
  };

  const commitSave = (payload: Product) => {
    if (isEditing) {
      onUpdateProduct?.(payload);
      onCreateProduct?.(payload);
    } else {
      onCreateProduct?.(payload);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const payload = buildProductPayload();
    if (!payload) return;

    commitSave(payload);
    setSavedPreview(payload);
  };

  const handleSaveAndGoToProducts = () => {
    setErrorMessage(null);
    const payload = buildProductPayload();
    if (!payload) return;

    commitSave(payload);
    navigate("/seller/products", {
      state: isEditing
        ? { updatedProduct: payload }
        : { newProduct: payload },
    });
  };

  const previewImages = [...images, ...parseCommaList(imageUrlInput)];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-borderLight bg-surfaceCard p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-accentSoft px-2.5 py-1 text-[11px] font-bold text-cardAccent">
            {isEditing ? `Editing ${editingProduct?.id}` : "Catalog Management"}
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-primary sm:text-2xl">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h2>
          <p className="mt-1 text-xs text-textMuted sm:text-sm">
            {isEditing
              ? "Update product details, pricing, stock count, images, or variants."
              : "Create a new product matching your store schema with multiple images, sizes, and variants."}
          </p>
        </div>

        <Link
          to="/seller/products"
          className="inline-flex items-center justify-center rounded-xl border border-borderLight bg-surface px-4 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
        >
          ← Back to Products
        </Link>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-cardAccent/40 bg-accentSoft px-4 py-3 text-xs font-semibold text-cardAccent sm:text-sm"
        >
          {errorMessage}
        </div>
      )}

      {/* Saved / Updated JSON Preview Banner */}
      {savedPreview && (
        <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
          <div className="flex items-center justify-between bg-cardHeader px-5 py-3 text-xs font-bold text-white sm:text-sm">
            <span>
              {isEditing ? "Updated Product Payload" : "Product Payload Ready"} (
              {savedPreview.id})
            </span>
            <button
              type="button"
              onClick={() => setSavedPreview(null)}
              className="rounded-lg border border-white/25 px-2 py-0.5 text-[11px] hover:bg-white/15"
            >
              Dismiss
            </button>
          </div>
          <pre className="overflow-x-auto bg-surface p-4 text-[11px] leading-relaxed text-primary sm:text-xs">
            {JSON.stringify(savedPreview, null, 2)}
          </pre>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left Form Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic Info */}
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="bg-cardHeader px-5 py-3 text-xs font-bold text-white sm:text-sm">
              Basic Information
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-id"
                  className="block text-xs font-bold text-primary"
                >
                  Product ID *
                </label>
                <input
                  id="product-id"
                  type="text"
                  value={id}
                  disabled={isEditing}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="cl-116"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="category-type"
                  className="block text-xs font-bold text-primary"
                >
                  Category Type *
                </label>
                <select
                  id="category-type"
                  value={categoryType}
                  onChange={(e) =>
                    handleCategoryTypeChange(
                      e.target.value as Product["categoryType"],
                    )
                  }
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs font-medium text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                >
                  {CATEGORY_PRESETS.map((preset) => (
                    <option
                      key={preset.categoryType}
                      value={preset.categoryType}
                    >
                      {preset.categoryType} ({preset.categoryLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="product-title"
                  className="block text-xs font-bold text-primary"
                >
                  Product Title *
                </label>
                <input
                  id="product-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="স্লিম ফিট ডেনিম জিন্স / প্রিমিয়াম কটন টি-শার্ট"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="category-label"
                  className="block text-xs font-bold text-primary"
                >
                  Category Label *
                </label>
                <input
                  id="category-label"
                  type="text"
                  value={categoryLabel}
                  onChange={(e) => setCategoryLabel(e.target.value)}
                  placeholder="জামাকাপড়"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="product-stock"
                  className="block text-xs font-bold text-primary"
                >
                  Stock Quantity *
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="25"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="product-description"
                  className="block text-xs font-bold text-primary"
                >
                  Description
                </label>
                <textarea
                  id="product-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="স্ট্রেচড ডেনিম ফেব্রিকের স্লিম ফিট জিন্স। আরামদায়ক এবং স্টাইলিশ।"
                  className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Multiple Images */}
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="bg-cardHeader px-5 py-3 text-xs font-bold text-white sm:text-sm">
              Pricing & Multiple Images ({images.length})
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="regular-price"
                    className="block text-xs font-bold text-primary"
                  >
                    Regular Price (৳) *
                  </label>
                  <input
                    id="regular-price"
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1450"
                    className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="discount-price"
                    className="block text-xs font-bold text-primary"
                  >
                    Discount Price (৳)
                  </label>
                  <input
                    id="discount-price"
                    type="number"
                    min={1}
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="1190"
                    className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              {/* Upload Multiple Files */}
              <div>
                <span className="block text-xs font-bold text-primary">
                  Upload Multiple Images *
                </span>
                <label
                  htmlFor="product-images-upload"
                  className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-borderLight bg-surface px-4 py-5 text-center transition hover:border-cardHeader hover:bg-accentSoft/40"
                >
                  <Upload
                    className="h-5 w-5 text-cardAccent"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold text-primary sm:text-sm">
                    Click to select multiple photos from device
                  </span>
                  <span className="text-[11px] text-textMuted">
                    PNG, JPG, WEBP supported • First image becomes main cover
                  </span>
                  <input
                    id="product-images-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFilesUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Add Image URLs */}
              <div>
                <label
                  htmlFor="image-url-input"
                  className="block text-xs font-bold text-primary"
                >
                  Or Add Image URLs (comma-separated)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="image-url-input"
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80"
                    className="flex-1 rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrls}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-borderLight bg-surface px-4 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Add URL</span>
                  </button>
                </div>
              </div>

              {/* Uploaded / Added Gallery Thumbnails */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {images.map((imgSrc, idx) => (
                    <div
                      key={`gallery-${idx}`}
                      className="group relative overflow-hidden rounded-xl border border-borderLight bg-surface p-2"
                    >
                      <div className="h-24 w-full overflow-hidden rounded-lg bg-surfaceCard">
                        <img
                          src={imgSrc}
                          alt={`Product photo ${idx + 1}`}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-1">
                        {idx === 0 ? (
                          <span className="rounded bg-cardAccent px-1.5 py-0.5 text-[10px] font-bold text-white">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(idx)}
                            title="Set as cover image"
                            className="inline-flex items-center gap-0.5 rounded border border-borderLight bg-surfaceCard px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-accentSoft hover:text-cardAccent"
                          >
                            <Star className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>Cover</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label={`Remove image ${idx + 1}`}
                          className="rounded border border-borderLight bg-surfaceCard p-1 text-cardAccent transition hover:bg-accentSoft"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Variants & Sizes (Shirt/Top Sizes + Pant/Waist Sizes) */}
          <div className="overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="bg-cardHeader px-5 py-3 text-xs font-bold text-white sm:text-sm">
              Variants & Sizes
            </div>

            <div className="space-y-5 p-5">
              {isClothing ? (
                <>
                  {/* Shirt / Top Sizes */}
                  <div>
                    <span className="block text-xs font-bold text-primary">
                      Shirt / Top Sizes
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {TOP_SIZES.map((size) => {
                        const active = selectedSizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSize(size)}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? "bg-cardAccent text-white"
                                : "border border-borderLight bg-surface text-primary hover:bg-accentSoft"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pant / Waist Sizes */}
                  <div>
                    <span className="block text-xs font-bold text-primary">
                      Pant / Waist Sizes
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {PANT_SIZES.map((size) => {
                        const active = selectedSizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSize(size)}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? "bg-cardAccent text-white"
                                : "border border-borderLight bg-surface text-primary hover:bg-accentSoft"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Size Input */}
                  <div>
                    <label
                      htmlFor="custom-size-input"
                      className="block text-xs font-bold text-primary"
                    >
                      Custom Size (optional, comma-separated)
                    </label>
                    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        id="custom-size-input"
                        type="text"
                        value={customSizeInput}
                        onChange={(e) => setCustomSizeInput(e.target.value)}
                        placeholder="e.g. 38, Free Size"
                        className="flex-1 rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomSizes}
                        className="rounded-xl border border-borderLight bg-surface px-4 py-2 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
                      >
                        Add Size
                      </button>
                    </div>

                    {extraSizes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {extraSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleSize(sz)}
                            className="rounded-lg bg-cardAccent px-3 py-1 text-xs font-bold text-white"
                            title="Click to remove"
                          >
                            {sz} ×
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Colors */}
                  <div>
                    <label
                      htmlFor="product-colors"
                      className="block text-xs font-bold text-primary"
                    >
                      Colors (comma-separated)
                    </label>
                    <input
                      id="product-colors"
                      type="text"
                      value={colorsInput}
                      onChange={(e) => setColorsInput(e.target.value)}
                      placeholder="Blue, Black, Grey"
                      className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label
                    htmlFor="unit-options"
                    className="block text-xs font-bold text-primary"
                  >
                    Unit / Weight Options (comma-separated)
                  </label>
                  <input
                    id="unit-options"
                    type="text"
                    value={unitOptionsInput}
                    onChange={(e) => setUnitOptionsInput(e.target.value)}
                    placeholder="1 kg, 2 kg, 5 kg"
                    className="mt-1.5 w-full rounded-xl border border-borderLight bg-surface px-3.5 py-2 text-xs text-primary focus:border-cardHeader focus:outline-none sm:text-sm"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="submit"
              className="rounded-xl border border-borderLight bg-surfaceCard px-5 py-2.5 text-xs font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent sm:text-sm"
            >
              Preview Payload
            </button>
            <button
              type="button"
              onClick={handleSaveAndGoToProducts}
              className="rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primaryHover sm:text-sm"
            >
              {isEditing ? "Update Product" : "Save Product"}
            </button>
          </div>
        </div>

        {/* Right Live Card Preview */}
        <div className="lg:col-span-4">
          <div className="sticky top-20 overflow-hidden rounded-2xl border border-borderLight bg-surfaceCard shadow-xs">
            <div className="flex items-center justify-between bg-cardHeader px-4 py-2.5 text-xs font-bold text-white">
              <span>{categoryLabel || "Category"}</span>
              <span className="rounded bg-cardAccent px-2 py-0.5 text-[11px] text-white">
                {Number(stock) > 0 ? `${stock} in stock` : "Out of stock"}
              </span>
            </div>

            <div className="p-4">
              <div className="flex h-48 items-center justify-center overflow-hidden rounded-xl border border-borderLight bg-surface p-3">
                {previewImages[0] ? (
                  <img
                    src={previewImages[0]}
                    alt={title || "Product preview"}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-textMuted">
                    Image preview will appear here
                  </span>
                )}
              </div>

              {previewImages.length > 1 && (
                <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
                  {previewImages.map((src, idx) => (
                    <img
                      key={`thumb-${idx}`}
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="h-11 w-11 shrink-0 rounded-lg border border-borderLight bg-surface object-contain p-0.5"
                    />
                  ))}
                </div>
              )}

              <div className="mt-4">
                <p className="text-[11px] font-semibold text-textMuted">
                  ID: {id || "—"}
                </p>
                <h3 className="mt-0.5 font-heading text-base font-bold text-primary">
                  {title || "Product Title Preview"}
                </h3>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-cardAccent">
                    ৳
                    {Number(discountPrice) > 0
                      ? Number(discountPrice).toLocaleString()
                      : Number(price) > 0
                        ? Number(price).toLocaleString()
                        : "0"}
                  </span>
                  {Number(discountPrice) > 0 && Number(price) > 0 && (
                    <span className="text-xs text-textMuted line-through">
                      ৳{Number(price).toLocaleString()}
                    </span>
                  )}
                </div>

                {description && (
                  <p className="mt-2 line-clamp-2 text-xs text-textMuted">
                    {description}
                  </p>
                )}

                {isClothing && selectedSizes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selectedSizes.map((sz) => (
                      <span
                        key={sz}
                        className="rounded-md border border-borderLight bg-surface px-2 py-0.5 text-[11px] font-bold text-primary"
                      >
                        {sz}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;