import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  addToCart,
  clearCart,
  removeFromCart,
  updateQuantity,
  type CartItem,
} from "./cartItemSlice";
import type { Product, SelectedAttributes } from "../../types/product";

export const useCartItem = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cartItem.items);

  const { totalItems, subtotal } = useMemo(() => {
    let count = 0;
    let sum = 0;

    for (const item of items) {
      const unitPrice = item.product.discountPrice ?? item.product.price;
      count += item.quantity;
      sum += unitPrice * item.quantity;
    }

    return {
      totalItems: count,
      subtotal: sum,
    };
  }, [items]);

  const handleAddToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      selectedAttributes: SelectedAttributes = {},
    ) => {
      dispatch(
        addToCart({
          product,
          quantity,
          selectedAttributes,
        }),
      );
    },
    [dispatch],
  );

  const handleUpdateQuantity = useCallback(
    (cartItemId: string, quantity: number) => {
      dispatch(updateQuantity({ cartItemId, quantity }));
    },
    [dispatch],
  );

  const handleRemoveFromCart = useCallback(
    (cartItemId: string) => {
      dispatch(removeFromCart(cartItemId));
    },
    [dispatch],
  );

  const handleClearCart = useCallback(() => {
    dispatch(clearCart());
  }, [dispatch]);

  return {
    items,
    totalItems,
    subtotal,
    addToCart: handleAddToCart,
    updateQuantity: handleUpdateQuantity,
    removeFromCart: handleRemoveFromCart,
    clearCart: handleClearCart,
  };
};

export type { CartItem };
export default useCartItem;