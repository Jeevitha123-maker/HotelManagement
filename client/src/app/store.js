import { configureStore } from "@reduxjs/toolkit";
import hotelReducer from "../features/hotels/hotelSlice.js";

export const store = configureStore({
    reducer: {
        hotels: hotelReducer
    }
});