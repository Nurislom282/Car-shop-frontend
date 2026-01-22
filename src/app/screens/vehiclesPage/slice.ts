import { createSlice } from "@reduxjs/toolkit";

const InitialState = {
  brands: [],
  vehicles: [],
  chosenVehicle: null,
};

const vehiclesPageSlice = createSlice({
  name: "vehiclesPage",
  initialState: InitialState,
  reducers: {
    // keep action names used around the app but write to the canonical keys
    setBrand: (state, action) => {
      state.brands = action.payload;
    },
    setChosenCar: (state, action) => {
      state.chosenVehicle = action.payload;
    },
    setCars: (state, action) => {
      state.vehicles = action.payload;
    },
  },
});

export const { setBrand, setChosenCar, setCars } = vehiclesPageSlice.actions;

const VehiclesPageReducer = vehiclesPageSlice.reducer;
export default VehiclesPageReducer;
