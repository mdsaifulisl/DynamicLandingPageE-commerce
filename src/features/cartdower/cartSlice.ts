import { createSlice } from "@reduxjs/toolkit";

interface CartDrawerState {
  isOpen: boolean;
}

const initialState: CartDrawerState = {
  isOpen: false,
};

const cartDrawerSlice = createSlice({
  name: "cartDrawer",
  initialState,
  reducers: {
    openCartDrawer(state) {
      state.isOpen = true;
    },
    closeCartDrawer(state) {
      state.isOpen = false;
    },
    toggleCartDrawer(state) {
      state.isOpen = !state.isOpen;
    },
  },
});

export const { openCartDrawer, closeCartDrawer, toggleCartDrawer } =
  cartDrawerSlice.actions;

export const cartDrawerReducer = cartDrawerSlice.reducer;
export default cartDrawerSlice.reducer;