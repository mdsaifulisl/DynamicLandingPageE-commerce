import { configureStore } from '@reduxjs/toolkit';
import { cartDrawerReducer } from '../features/cartdower/cartSlice';
import { cartItemReducer } from '../features/cartItem/cartItemSlice';

export const store = configureStore({
  reducer: {
   
    cartDrawer: cartDrawerReducer,
    cartItem: cartItemReducer,
    
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;