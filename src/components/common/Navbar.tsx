import React from 'react';

interface NavbarProps {
  brandName?: string;
  cartCount: number;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brandName = 'ShopPulse',
  cartCount,
  onOpenCart,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-borderLight bg-surfaceCard/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="#hero"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-primary"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cardHeader text-sm font-extrabold text-white">
            {brandName.slice(0, 2).toUpperCase()}
          </span>
          <span className="font-heading">{brandName}</span>
        </a>

        {/* Cart Button */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Open shopping cart"
          className="relative inline-flex items-center gap-2 rounded-lg border border-borderLight bg-surface px-3.5 py-2 text-sm font-semibold text-primary transition hover:border-cardHeader hover:bg-accentSoft hover:text-cardAccent"
        >
          <svg
            className="h-5 w-5 text-cardAccent"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
            />
          </svg>
          <span>কার্ট</span>
          <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-cardAccent px-1.5 py-0.5 text-xs font-bold text-white">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;