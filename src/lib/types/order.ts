import { OrderStatus } from "../enums/order.enum";
import { Car } from "./car";

export interface OrderItemInput {
  itemQuantity: number;
  itemPrice: number;
  carId: string;
  orderId?: string;
}

export interface OrderItem {
  _id: string;
  itemQuantity: number;
  itemPrice: number;
  orderId: string;
  carId: string;
  productId?: string; // For backward compatibility
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  _id: string;
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: string;
  createdAt: Date;
  updatedAt: Date;

  /** from aggregations **/
  items?: OrderItem[];
  car_data?: Car[];
  
  /** legacy properties for compatibility **/
  orderItems?: OrderItem[];
  productData?: any[];
}

export interface OrderUpdateInput {
  orderId: string;
  orderStatus: OrderStatus;
}

export interface OrderIquery {
  page: number;
  limit: number;
  orderStatus: OrderStatus;
}
