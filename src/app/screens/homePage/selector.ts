import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectHomePage = (state: AppRootState) => state.homePage;

export const retriveTopUsers = createSelector(
  selectHomePage,
  (Homepage) => Homepage.topUsers
);

export const retriveEvents = createSelector(
  selectHomePage,
  (Homepage) => Homepage.events
);

export const retriveDiscountedCars = createSelector(
  selectHomePage,
  (Homepage) => Homepage.discountedCars
);

export const retriveTopViewedCars = createSelector(
  selectHomePage,
  (Homepage) => Homepage.topViewedCars
);
