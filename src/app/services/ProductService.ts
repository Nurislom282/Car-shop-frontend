import axios from "axios";
import { serverApi } from "../../lib/config";
import { Product } from "../../lib/types/product";
import { Car, CarInquiry, Brand } from "../../lib/types/car";

class ProductService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getProducts(
    input: CarInquiry
  ): Promise<{ cars: Car[]; total: number }> {
    try {
      let url = `${this.path}/car/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;
      if (input.carCollection) {
        // Send both lowercase and uppercase variants to be compatible with backend expectations
        const v = `${input.carCollection}`;
        url += `&carCollection=${encodeURIComponent(v)}&collection=${encodeURIComponent(v.toUpperCase())}`;
      }
      if (input.brandId) {
        url += `&brandId=${input.brandId}`;
      }
      if (input.search) url += `&search=${input.search}`;

      const result = await axios.get(url);
      console.log("getProducts:", result);

      // Normalize different backend response shapes
      const payload = result.data as any;
      if (Array.isArray(payload)) {
        const inferredTotal =
          (result.headers && Number(result.headers["x-total-count"])) || payload.length || 0;
        return { cars: payload, total: inferredTotal };
      }
      if (payload && Array.isArray(payload.cars)) {
        const total = typeof payload.total === "number" ? payload.total : payload.cars.length;
        return { cars: payload.cars, total };
      }
      if (payload && Array.isArray(payload.data)) {
        const total = typeof payload.total === "number" ? payload.total : payload.data.length;
        return { cars: payload.data, total };
      }
      // Fallback: try to coerce to array
      return { cars: [], total: 0 };
    } catch (err) {
      console.log("Error, getProducts:", err);
      throw err;
    }
  }

  public async getProduct(productId: string): Promise<Product> {
    try {
      const url = `${this.path}/car/${productId}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getProduct:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getProduct:", err);
      throw err;
    }
  }

  public async getBrands(): Promise<Brand[]> {
    try {
      const url = `${this.path}/brand/all`;
      const result = await axios.get(url);
      console.log("getBrands:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getBrands:", err);
      throw err;
    }
  }

  public async getCarsByBrand(brandId: string, page: number = 1, limit: number = 8, order: string = "createdAt"): Promise<{ cars: Car[]; total: number }> {
    try {
      const url = `${this.path}/car/brand/${brandId}?page=${page}&limit=${limit}&order=${order}`;
      const result = await axios.get(url);
      console.log("getCarsByBrand:", result);

      // Normalize different backend response shapes
      const payload = result.data as any;
      if (Array.isArray(payload)) {
        const inferredTotal =
          (result.headers && Number(result.headers["x-total-count"])) || payload.length || 0;
        return { cars: payload, total: inferredTotal };
      }
      if (payload && Array.isArray(payload.cars)) {
        const total = typeof payload.total === "number" ? payload.total : payload.cars.length;
        return { cars: payload.cars, total };
      }
      if (payload && Array.isArray(payload.data)) {
        const total = typeof payload.total === "number" ? payload.total : payload.data.length;
        return { cars: payload.data, total };
      }
      // Fallback: try to coerce to array
      return { cars: [], total: 0 };
    } catch (err) {
      console.log("Error, getCarsByBrand:", err);
      throw err;
    }
  }
}

export default ProductService;
