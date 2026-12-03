
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios.js";

const initialState = {
    hotels: [],
    totalHotels:0,
    loading: false,
    error: null
};

export const fetchHotels = createAsyncThunk(
    "hotels/fetchHotels",
    async (params = {}) => {
        const response = await api.get("/hotels", {
            params: params
        });

        return response.data;
    }
);

const hotelSlice = createSlice({
    name: "hotels",

    initialState,

    reducers: {
        setHotels: (state, action) => {
            state.hotels = action.payload;
        },

        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setError: (state, action) => {
            state.error = action.payload;
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchHotels.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchHotels.fulfilled, (state, action) => {
                state.loading = false;
                state.hotels = action.payload.hotels;
                state.totalHotels = action.payload.totalHotels;
            })

            .addCase(fetchHotels.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    }
});

export const {
    setHotels,
    setLoading,
    setError
} = hotelSlice.actions;

export default hotelSlice.reducer;
