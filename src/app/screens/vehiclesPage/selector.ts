import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectVehiclesPage = (state: AppRootState) => state.vehiclesPage;

// Selectors aligned with VehiclesPageState: { brands, vehicles, chosenVehicle }
export const retriveBrand = createSelector(
  selectVehiclesPage,
  (vehiclesPage) => vehiclesPage.brands
);

export const retriveVehicles = createSelector(
  selectVehiclesPage,
  (vehiclesPage) => vehiclesPage.vehicles
);

export const retriveChosenVehicle = createSelector(
  selectVehiclesPage,
  (vehiclesPage) => vehiclesPage.chosenVehicle
);
