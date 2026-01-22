
import { createSlice } from "@reduxjs/toolkit";
import { HomePageState } from "../../../lib/types/screen";

const InitialState: HomePageState = {
  topUsers: [],
  topViewedCars: [],
  discountedCars: [],
  events: []
};

const homePageSlice = createSlice({
  name: "homePage",
  initialState: InitialState,
  reducers: {
    setTopUsers: (state, action) => {
      state.topUsers = action.payload;
    },
    setDiscountedCars: (state, action) => {
      state.discountedCars = action.payload;
    },
    setTopViewedCars: (state, action) => {
      state.topViewedCars = action.payload;
    },
    setEvents: (state, action) => {
      state.events = action.payload;
    },
  },
});

export const {
  setTopUsers,
  setDiscountedCars,
  setTopViewedCars,
  setEvents
} = homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
