import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "../components/common/Navbar";
import { CartDrawer } from "../components/common/CartDrawer";
import Footer from "../components/common/Footer";
import { useCartDrawer } from "../features/cartdower/useCartDrawer";
import { useCartItem } from "../features/cartItem/useCartItem";

export const MainLayout: React.FC = () => {
  const { totalItems } = useCartItem();
  const { openCartDrawer } = useCartDrawer();

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar
        brandName="ShopPulse"
        cartCount={totalItems}
        onOpenCart={openCartDrawer}
      />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer brandName="Saiful" />

      <CartDrawer />
    </div>
  );
};

export default MainLayout;






