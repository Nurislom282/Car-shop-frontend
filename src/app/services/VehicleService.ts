import axios from "axios";
import { serverApi } from "../../lib/config";
import { Car, CarInquiry } from "../../lib/types/car";

class VehicleService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getVehicles(input: CarInquiry): Promise<{ cars: Car[]; total: number }> {
    try {
      let url = `${this.path}/car/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;
      if (input.brandId) {
        url += `&brandId=${input.brandId}`;
      }
      if (input.search) url += `&search=${input.search}`;

      const result = await axios.get(url);
      console.log("getVehicles:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getVehicles:", err);
      throw err;
    }
  }

  public async getVehicle(vehicleId: string): Promise<Car> {
    try {
      const url = `${this.path}/car/${vehicleId}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getVehicle:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getVehicle:", err);
      throw err;
    }
  }

  public async getDiscountedVehicles(): Promise<Car[]> {
    try {
      const url = `${this.path}/car/discounted?_=${Date.now()}`;
      const result = await axios.get(url, {
        headers: {
          "Cache-Control": "no-store",
          Pragma: "no-cache",
        },
      });
      console.log("getDiscountedVehicles:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getDiscountedVehicles:", err);
      throw err;
    }
  }

  public async getTopViewedVehicles(): Promise<Car[]> {
    try {
      const url = `${this.path}/car/top-viewed`;
      const result = await axios.get(url, {
        headers: {
          "Cache-Control": "no-store",
          Pragma: "no-cache",
        },
      });
      console.log("getTopViewedVehicles:", result);

      // The API returns data in a nested format: { data: [...] }
      if (result.data && Array.isArray(result.data.data)) {
        return result.data.data;
      }
      
      return [];
    } catch (err) {
      console.log("Error, getTopViewedVehicles:", err);
      return [];
    }
  }

  public async getVehiclesByBrand(brandId: string): Promise<Car[]> {
    try {
      const url = `${this.path}/car/brand/${brandId}`;
      const result = await axios.get(url);
      console.log("getVehiclesByBrand:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getVehiclesByBrand:", err);
      throw err;
    }
  }
  
  public async getVehicleCategories(): Promise<string[]> {
    try {
      const url = `${this.path}/car/brands`;
      const result = await axios.get(url);
      console.log("getVehicleCategories:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getVehicleCategories:", err);
      return [];
    }
  }
}

export default VehicleService;