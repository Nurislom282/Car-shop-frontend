import React, { useEffect } from "react";
import Statistics from "./Statistics";
import DiscountedCars from "./DiscountedCars";
import TopViewedCars from "./TopViewedCars";
import Advertisement from "./Advaertisement";
import ActiveUsers from "./ActiveUsers";
import Events from "./Events";
import "../../../css/home.css";

/** REDUX **/
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";

/** MANTIQLAR **/
import { setTopUsers, setDiscountedCars, setTopViewedCars } from "./slice";
import MemberService from "../../services/MemberService";
import { error } from "console";
import { Member } from "../../../lib/types/member";
import VehicleService from "../../services/VehicleService";
import { Car } from "../../../lib/types/car";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
  setDiscountedCars: (data: Car[]) => dispatch(setDiscountedCars(data)),
  setTopViewedCars: (data: Car[]) => dispatch(setTopViewedCars(data)),
});

export default function Homepage() {
  const { setTopUsers, setDiscountedCars, setTopViewedCars } = actionDispatch(
    useDispatch()
  );
  //Select: Store => Data

  useEffect(() => {
    //Backend server data fetch => Data
    const member = new MemberService();
    member
      .getTopUsers()
      .then((data: any) => {
        setTopUsers(data);
      })
      .catch((err: any) => console.log(err));

    const vehicleService = new VehicleService();
    vehicleService
      .getDiscountedVehicles()
      .then((data: any) => {
        setDiscountedCars(data);
      })
      .catch((err: any) => console.log(err));

    vehicleService
      .getTopViewedVehicles()
      .then((data: any) => {
        setTopViewedCars(data);
      })
      .catch((err: any) => console.log(err));
    //slice: Data => Store
  });

  return (
    <div className={"homepage"}>
      <Statistics />
      <DiscountedCars />
      <TopViewedCars />
      <Advertisement />
      <ActiveUsers />
      <Events />
    </div>
  );
}
