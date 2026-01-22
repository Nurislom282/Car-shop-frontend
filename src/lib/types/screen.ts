/** REACT APP STATE **/

import { Member } from "./member";
import { Order } from "./order";
import { Car } from "./car";
import { Brand } from "./car";
import { Event } from "./event";

export interface AppRootState {
  homePage: HomePageState;
  vehiclesPage: VehiclesPageState;
  ordersPage: OrdersPageState;
}

/** HOMEPAGE **/
export interface HomePageState {
  topViewedCars: Car[];
  discountedCars: Car[];
  topUsers: Member[];
  events: Event[];
}

/** VEHICLES PAGE **/
export interface VehiclesPageState {
  brands: Brand[];
  vehicles: Car[];
  chosenVehicle: Car;
}

/** ORDERS PAGE **/
export interface OrdersPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
