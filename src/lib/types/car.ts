import { CarCollection } from "../enums/car.enum";

export interface Car {
  _id: string;
  carName: string;
  carPrice: number;
  carModel: string;
  carYear: number;
  carColor: string;
  carMileage: number;
  discount: number;
  carDesc?: string;
  carImages: string[];
  carViews: number;
  brandId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CarInquiry {
  page: number;
  limit: number;
  order: string;
  search?: string;
  carCollection?: CarCollection;
  brandId?: string;
}

export interface Brand {
  _id: string;
  brandName: string;
  brandImage?: string;
  carCount?: number;
}