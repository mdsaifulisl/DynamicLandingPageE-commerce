import { Route } from "react-router-dom";
import { Dashboard } from "../pages/seller/Dashboard";
import { Products } from "../pages/seller/Products";
import AddProduct from "../pages/seller/AddProduct";
import Orders from "../pages/seller/Orders";
import { Earnings } from "../pages/seller/Earnings";
import { Settings } from "../pages/seller/Settings";

export const sellerRoutes = (
  <>
    <Route index element={<Dashboard />} />
    <Route path="/seller/products" element={<Products />} />
    <Route path="/seller/products/new" element={<AddProduct />} />
    <Route path="/seller/orders" element={<Orders />} />
    <Route path="/seller/earnings" element={<Earnings />} />
    <Route path="/seller/settings" element={<Settings />} />
  </>
);