/* eslint-disable react-refresh/only-export-components */
import { Route } from "react-router-dom";

import { Home } from "../pages/public/Home/Home"
import ProductDetails from "../pages/public/ProductDetails";
import Checkout from "../pages/public/Checkout";






export const publicRoutes = (
  <>
    <Route index path="/" element={<Home />} />
    <Route path="/products/:id" element={<ProductDetails />} />
    <Route path="/checkout" element={<Checkout />} />
  </>
);