import axios from "axios";
import { serverApi } from "../../lib/config";
import { Brand } from "../../lib/types/car";

class BrandService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getTopBrands(): Promise<Brand[]> {
    try {
      const url = `${this.path}/brand/top`;
      const result = await axios.get(url);
      console.log("getTopBrands:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getTopBrands:", err);
      throw err;
    }
  }

  public async getAllBrands(): Promise<Brand[]> {
    try {
      const url = `${this.path}/brand/all`;
      const result = await axios.get(url);
      console.log("getAllBrands:", result);

      // Transform API response to match Brand interface
      // API returns: { data: [{ BrandName, BrandImages[], _id, ... }] }
      // We need: [{ brandName, brandImage, _id }]
      const brandsData = result.data?.data || result.data || [];
      
      return brandsData.map((brand: any) => ({
        _id: brand._id,
        brandName: brand.BrandName || brand.brandName || '',
        brandImage: brand.BrandImages && brand.BrandImages.length > 0 
          ? brand.BrandImages[0] 
          : brand.brandImage || undefined,
        carCount: brand.carCount,
      }));
    } catch (err) {
      console.log("Error, getAllBrands:", err);
      throw err;
    }
  }

  public async getBrandById(brandId: string): Promise<Brand> {
    try {
      const { data } = await axios.get(`${serverApi}/brand/${brandId}`);
      return data;
    } catch (err) {
      throw err;
    }
  }
}

export default BrandService;