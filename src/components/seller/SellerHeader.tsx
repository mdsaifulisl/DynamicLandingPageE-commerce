import React from "react";
import { Link } from "react-router-dom";

interface SellerHeaderProps {
  pageTitle?: string;
  sellerName?: string;
  shopName?: string;
  onOpenSidebar: () => void;
}

export const SellerHeader: React.FC<SellerHeaderProps> = ({
  pageTitle = "Seller Dashboard",
  sellerName = "Saiful Islam",
  shopName = "ShopPulse Official",
  onOpenSidebar,
}) => {
  const initials = sellerName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-borderLight bg-surfaceCard px-4 sm:px-6">
      {/* Left: Mobile Menu Trigger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className="inline-flex items-center justify-center rounded-lg border border-borderLight bg-surface p-2 text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent lg:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div>
          <h1 className="font-heading text-base font-bold text-primary sm:text-lg">
            {pageTitle}
          </h1>
          <p className="hidden text-xs text-textMuted sm:block">{shopName}</p>
        </div>
      </div>

      {/* Right: Quick Action & Seller Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          to="/seller/products/new"
          className="hidden rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primaryHover sm:inline-flex"
        >
          + Add Product
        </Link>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-borderLight bg-surface p-2 text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 sm:h-5 sm:w-5"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cardAccent" />
        </button>

        <div className="flex items-center gap-2.5 rounded-xl border border-borderLight bg-surface px-2.5 py-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cardHeader text-xs font-bold text-white">
            {initials}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-xs font-bold leading-tight text-primary">
              {sellerName}
            </p>
            <p className="text-[11px] text-textMuted">Verified Seller</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default SellerHeader;