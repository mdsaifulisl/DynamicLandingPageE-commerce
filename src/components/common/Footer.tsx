import React from "react";
import { Link } from "react-router-dom";

interface FooterProps {
  brandName?: string;
}

export const Footer: React.FC<FooterProps> = ({ brandName = "ShopPulse" }) => {
  const currentYear = new Date().getFullYear();

  const scrollToProducts = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById("products");
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="border-t border-borderLight bg-surfaceCard text-primary">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Info */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="font-heading text-xl font-extrabold tracking-tight text-primary"
            >
              {brandName}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-textMuted">
              Curated apparel, farm-fresh fruits, and daily essentials delivered
              straight to your doorstep.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">
              Quick Links
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-textMuted">
              <li>
                <Link to="/" className="transition hover:text-cardAccent">
                  Home
                </Link>
              </li>

              <li>
                <a
                  href="/#products"
                  onClick={scrollToProducts}
                  className="transition hover:text-cardAccent"
                >
                  All Products
                </a>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="transition hover:text-cardAccent"
                >
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/seller" className="transition hover:text-cardAccent">
                  Seller Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">
              Categories
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-textMuted">
              <li>
                <a
                  href="/#products"
                  onClick={scrollToProducts}
                  className="transition hover:text-cardAccent"
                >
                  Apparel & Clothing
                </a>
              </li>
              <li>
                <a
                  href="/#products"
                  onClick={scrollToProducts}
                  className="transition hover:text-cardAccent"
                >
                  Fresh Fruits
                </a>
              </li>
              <li>
                <a
                  href="/#products"
                  onClick={scrollToProducts}
                  className="transition hover:text-cardAccent"
                >
                  Daily Essentials
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary">
              Support
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-textMuted">
              <li>Dhaka, Bangladesh</li>
              <li>support@shoppulse.com</li>
              <li>+880 1700-000000</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-borderLight pt-6 text-xs text-textMuted sm:flex-row sm:text-sm">
          <p>
            © {currentYear} {brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="rounded-md bg-accentSoft px-2.5 py-1 text-xs font-semibold text-cardAccent">
              Cash on Delivery
            </span>
            <span className="rounded-md bg-accentSoft px-2.5 py-1 text-xs font-semibold text-cardAccent">
              bKash / Nagad
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
