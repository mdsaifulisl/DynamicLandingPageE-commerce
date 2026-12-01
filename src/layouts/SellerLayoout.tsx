import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { SellerSidebar } from "../components/seller/SellerSidebar";
import { SellerHeader } from "../components/seller/SellerHeader";

export const SellerLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-surface text-primary">
      {/* Left Sidebar */}
      <SellerSidebar
        brandName="ShopPulse"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Right Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <SellerHeader
          pageTitle="Seller Dashboard"
          sellerName="Saiful Islam"
          shopName="ShopPulse Official"
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;