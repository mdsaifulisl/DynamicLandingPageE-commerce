import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product, SelectedAttributes } from "../../types/product";

export interface CartProductSummary {
  id: string;
  title: string;
  price: number;
  discountPrice?: number;
  categoryType: Product["categoryType"];
  categoryLabel: string;
  image: string;
  stock: number;
}

export interface CartItem {
  cartItemId: string;
  product: CartProductSummary;
  quantity: number;
  selectedAttributes: SelectedAttributes;
}

export interface AddToCartPayload {
  product: Product | CartProductSummary;
  quantity?: number;
  selectedAttributes?: SelectedAttributes;
}

export interface UpdateQuantityPayload {
  cartItemId: string;
  quantity: number;
}

interface CartItemState {
  items: CartItem[];
}

const CART_STORAGE_KEY = "cart_items";

const toCartProductSummary = (
  product: Product | CartProductSummary,
): CartProductSummary => {
  const primaryImage = Array.isArray(product.image)
    ? product.image[0] ?? ""
    : product.image ?? "";

  return {
    id: product.id,
    title: product.title,
    price: product.price,
    ...(product.discountPrice !== undefined
      ? { discountPrice: product.discountPrice }
      : {}),
    categoryType: product.categoryType,
    categoryLabel: product.categoryLabel,
    image: primaryImage,
    stock: product.stock,
  };
};

const loadCartItems = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry): entry is CartItem => {
        if (!entry || typeof entry !== "object") return false;
        const item = entry as Partial<CartItem>;
        return Boolean(
          item.cartItemId &&
            item.product &&
            typeof item.product.id === "string" &&
            typeof item.quantity === "number",
        );
      })
      .map((item) => ({
        cartItemId: item.cartItemId,
        product: toCartProductSummary(item.product),
        quantity: item.quantity,
        selectedAttributes: item.selectedAttributes ?? {},
      }));
  } catch {
    return [];
  }
};

const saveCartItems = (items: CartItem[]): void => {
  if (typeof window === "undefined") return;
  try {
    const slimItems: CartItem[] = items.map((item) => ({
      cartItemId: item.cartItemId,
      product: toCartProductSummary(item.product),
      quantity: item.quantity,
      selectedAttributes: item.selectedAttributes,
    }));
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(slimItems));
  } catch {
    // Ignore storage errors
  }
};

const buildCartItemId = (
  productId: string,
  selectedAttributes?: SelectedAttributes,
): string => {
  const parts = [productId];
  if (selectedAttributes?.size) parts.push(`size:${selectedAttributes.size}`);
  if (selectedAttributes?.unit) parts.push(`unit:${selectedAttributes.unit}`);
  return parts.join("__");
};

const initialState: CartItemState = {
  items: loadCartItems(),
};

const cartItemSlice = createSlice({
  name: "cartItem",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const { product, quantity = 1, selectedAttributes = {} } = action.payload;
      if (product.stock <= 0 || quantity <= 0) return;

      const summary = toCartProductSummary(product);
      const cartItemId = buildCartItemId(summary.id, selectedAttributes);
      const existing = state.items.find(
        (item) => item.cartItemId === cartItemId,
      );

      if (existing) {
        existing.quantity = Math.min(
          existing.quantity + quantity,
          summary.stock,
        );
        existing.product = summary;
      } else {
        state.items.push({
          cartItemId,
          product: summary,
          quantity: Math.min(quantity, summary.stock),
          selectedAttributes,
        });
      }

      saveCartItems(state.items);
    },
    updateQuantity(state, action: PayloadAction<UpdateQuantityPayload>) {
      const { cartItemId, quantity } = action.payload;
      const target = state.items.find((item) => item.cartItemId === cartItemId);
      if (!target) return;

      if (quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.cartItemId !== cartItemId,
        );
      } else {
        target.quantity = Math.min(quantity, Math.max(1, target.product.stock));
      }

      saveCartItems(state.items);
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.cartItemId !== action.payload,
      );
      saveCartItems(state.items);
    },
    clearCart(state) {
      state.items = [];
      saveCartItems(state.items);
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
} = cartItemSlice.actions;

export const cartItemReducer = cartItemSlice.reducer;
export default cartItemSlice.reducer;