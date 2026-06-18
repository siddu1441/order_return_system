import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import ordersReducer from '../features/orders/ordersSlice';
import returnsReducer from '../features/returns/returnsSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    orders: ordersReducer,
    returns: returnsReducer,
  },
  devTools: import.meta.env.DEV,
});

export default store;
