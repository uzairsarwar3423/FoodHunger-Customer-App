import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import restaurantReducer from './slices/restaurantSlice';
import locationReducer from './slices/locationSlice';
import searchReducer from './slices/searchSlice';
import menuReducer from './slices/menuSlice';
import addressReducer from './slices/addressSlice';
import orderReducer from './slices/orderSlice';
import notificationReducer from './slices/notificationSlice';
import favoriteReducer from './slices/favoriteSlice';
import socketReducer from './slices/socketSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        cart: cartReducer,
        restaurant: restaurantReducer,
        location: locationReducer,
        search: searchReducer,
        menu: menuReducer,
        address: addressReducer,
        order: orderReducer,
        notification: notificationReducer,
        favorite: favoriteReducer,
        socket: socketReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export default store;
