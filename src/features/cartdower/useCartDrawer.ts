import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  closeCartDrawer,
  openCartDrawer,
  toggleCartDrawer,
} from "./cartSlice";

export const useCartDrawer = () => {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.cartDrawer.isOpen);

  const handleOpenDrawer = () => {
    dispatch(openCartDrawer());
  };

  const handleCloseDrawer = () => {
    dispatch(closeCartDrawer());
  };

  const handleToggleDrawer = () => {
    dispatch(toggleCartDrawer());
  };

  return {
    isOpen,
    openCartDrawer: handleOpenDrawer,
    closeCartDrawer: handleCloseDrawer,
    toggleCartDrawer: handleToggleDrawer,
  };
};

export default useCartDrawer;