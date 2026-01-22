import React, { useEffect, useRef } from "react";
import { Container, Stack, Box, Typography, Chip, Paper, Button as MuiButton } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import Divider from "../../components/divider";
import Button from "@mui/material/Button";
import Rating from "@mui/material/Rating";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { FreeMode, Navigation, Thumbs } from "swiper";

/** REDUX **/
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { retriveChosenVehicle, retriveBrand } from "./selector";
/** MANTIQLAR **/
import { setBrand, setChosenCar } from "./slice";
import { Member } from "../../../lib/types/member";
import { Product } from "../../../lib/types/product";
import { useParams } from "react-router-dom";
import ProductService from "../../services/ProductService";
import { serverApi } from "../../../lib/config";
import { CartItem } from "../../../lib/types/search";
import BrandService from "../../services/BrandService";
import { Brand } from "../../../lib/types/car";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setBrand: (data: Brand[]) => dispatch(setBrand(data)),
  setChosenCar: (data: Product) => dispatch(setChosenCar(data)),
});

const chosenCarRetriver = createSelector(
  retriveChosenVehicle,
  (chosenProduct) => ({
    chosenProduct,
  })
);

const brandRetriver = createSelector(retriveBrand, (restaurant) => ({
  restaurant,
}));

interface ChosenProductProps {
  onAdd: (item: CartItem) => void;
}

export default function ChosenProduct(props: ChosenProductProps) {
  const { onAdd } = props;
  const { productId } = useParams<{ productId: string }>();
  const { setBrand, setChosenCar } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenCarRetriver);
  const { restaurant } = useSelector(brandRetriver);

  const prevProductIdRef = useRef<string>('');
  const prevBrandsFetched = useRef<boolean>(false);

  useEffect(() => {
    // Only fetch product if productId changed
    if (productId && productId !== prevProductIdRef.current && (!chosenProduct || chosenProduct._id !== productId)) {
      prevProductIdRef.current = productId;
      const product = new ProductService();
      product
        .getProduct(productId)
        .then((data) => setChosenCar(data))
        .catch((err) => {
          console.log(err);
          prevProductIdRef.current = ''; // Reset on error to allow retry
        });
    }
  }, [productId, chosenProduct, setChosenCar]);

  useEffect(() => {
    // Only fetch brands once if not already loaded
    if (!prevBrandsFetched.current && (!restaurant || !Array.isArray(restaurant) || restaurant.length === 0)) {
      prevBrandsFetched.current = true;
      const memeber = new BrandService();
      memeber
        .getAllBrands()
        .then((data) => setBrand(data))
        .catch((err) => {
          console.log(err);
          prevBrandsFetched.current = false; // Reset on error to allow retry
        });
    }
  }, [restaurant, setBrand]);

  if (!chosenProduct) return null;
  
  // Calculate discount using carPrice
  const discountPercent: number | undefined = (chosenProduct as any).carDeiscount ?? (chosenProduct as any).carDiscount ?? (chosenProduct as any).discount;
  const hasDiscount = typeof discountPercent === 'number' && discountPercent > 0;
  const discountedPrice = hasDiscount
    ? Math.max(0, Math.round(chosenProduct.carPrice * (1 - (discountPercent as number) / 100)))
    : chosenProduct.carPrice;
  
  return (
    <Box sx={{ backgroundColor: '#f8f9fa' }}>
      <Box sx={{ pt: 4, pb: 2, background: 'linear-gradient(90deg, #1b2339 0%, #2a3554 100%)' }}>
        <Container>
          <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
            {chosenProduct?.carName}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap" alignItems="center">
            <Chip label={Array.isArray(restaurant) ? (restaurant[0]?.brandName || 'Unknown brand') : ''} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
            {(chosenProduct as any).carModel && (
              <Chip label={`Model: ${(chosenProduct as any).carModel}`} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
            )}
            {(chosenProduct as any).carYear && (
              <Chip label={`Year: ${(chosenProduct as any).carYear}`} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} />
            )}
            <Chip label={`Views: ${chosenProduct?.carViews ?? 0}`} sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }} icon={<RemoveRedEyeIcon sx={{ color: 'white' }} />} />
            {hasDiscount ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip 
                  label={`$${chosenProduct.carPrice.toLocaleString()}`} 
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.2)', 
                    color: 'white',
                    textDecoration: 'line-through',
                    opacity: 0.7
                  }} 
                />
                <Chip 
                  label={`$${discountedPrice.toLocaleString()}`} 
                  color="warning" 
                  sx={{ color: 'white', fontWeight: 'bold' }} 
                />
                <Chip 
                  label={`-${discountPercent}%`} 
                  sx={{ 
                    bgcolor: '#d32f2f', 
                    color: 'white', 
                    fontWeight: 'bold' 
                  }} 
                />
              </Stack>
            ) : (
              <Chip label={`$${chosenProduct?.carPrice?.toLocaleString?.() ?? chosenProduct?.carPrice ?? ''}`} color="warning" sx={{ color: 'white', fontWeight: 'bold' }} />
            )}
          </Stack>
        </Container>
      </Box>

      <Container sx={{ py: 4 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          <Paper elevation={3} sx={{ flex: 1, borderRadius: 3, overflow: 'hidden' }}>
            <Box sx={{ 
              position: 'relative', 
              bgcolor: '#000', 
              width: '100%', 
              height: '500px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Swiper
                loop={chosenProduct?.carImages.length > 1}
                spaceBetween={10}
                navigation={true}
                modules={[FreeMode, Navigation, Thumbs]}
                className="swiper-area"
                style={{ 
                  width: '100%', 
                  height: '100%',
                  '--swiper-navigation-color': '#fff',
                  '--swiper-pagination-color': '#fff'
                } as any}
              >
                {chosenProduct?.carImages && chosenProduct.carImages.length > 0 ? (
                  chosenProduct.carImages.map((ele: string, index: number) => {
                    const imagePath = `${serverApi}/${ele}`;
                    return (
                      <SwiperSlide key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <Box
                          component="img"
                          src={imagePath}
                          alt={`${chosenProduct.carName} - Image ${index + 1}`}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            display: 'block',
                            backgroundColor: '#000'
                          }}
                          onError={(e: any) => {
                            e.target.src = '/icons/noimage-list.svg';
                          }}
                        />
                      </SwiperSlide>
                    );
                  })
                ) : (
                  <SwiperSlide style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <Box
                      component="img"
                      src="/icons/noimage-list.svg"
                      alt="No image available"
                      sx={{
                        width: '50%',
                        height: 'auto',
                        objectFit: 'contain'
                      }}
                    />
                  </SwiperSlide>
                )}
              </Swiper>
              {hasDiscount ? (
                <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-end' }}>
                  <Chip
                    label={`-${discountPercent}%`}
                    sx={{ 
                      bgcolor: '#d32f2f', 
                      color: 'white', 
                      fontWeight: 'bold',
                      fontSize: '0.875rem'
                    }}
                  />
                  <Chip
                    label={`$${discountedPrice.toLocaleString()}`}
                    color="warning"
                    sx={{ fontWeight: 'bold' }}
                  />
                </Box>
              ) : (
                <Chip
                  label={`$${chosenProduct?.carPrice?.toLocaleString?.() ?? chosenProduct?.carPrice ?? ''}`}
                  color="warning"
                  sx={{ position: 'absolute', top: 16, right: 16, fontWeight: 'bold' }}
                />
              )}
            </Box>
          </Paper>

          <Paper elevation={3} sx={{ flex: 1, borderRadius: 3, p: 3 }}>
            {/* Complete Car Information Section */}
            <Box sx={{ mb: 3, p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#333', borderBottom: '2px solid #1976d2', pb: 1 }}>
                Complete Car Information
              </Typography>
              <Stack spacing={1.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Name:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold', flex: 1 }}>
                    {chosenProduct?.carName || 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Brand:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {Array.isArray(restaurant) ? (restaurant[0]?.brandName || 'Unknown') : 'Unknown'}
                  </Typography>
                </Box>
                
                {(chosenProduct as any).carModel && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Model:
                    </Typography>
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {(chosenProduct as any).carModel}
                    </Typography>
                  </Box>
                )}
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Price:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1, fontWeight: 'bold', color: hasDiscount ? '#2e7d32' : '#333' }}>
                    {hasDiscount ? (
                      <>
                        <span style={{ textDecoration: 'line-through', color: '#9e9e9e', marginRight: '8px' }}>
                          ${chosenProduct.carPrice.toLocaleString()}
                        </span>
                        ${discountedPrice.toLocaleString()}
                      </>
                    ) : (
                      `$${chosenProduct?.carPrice?.toLocaleString?.() ?? chosenProduct?.carPrice ?? 'N/A'}`
                    )}
                  </Typography>
                </Box>
                
                {hasDiscount && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Discount:
                    </Typography>
                    <Chip 
                      label={`${discountPercent}% OFF`}
                      size="small"
                      sx={{ bgcolor: '#d32f2f', color: 'white', fontWeight: 'bold' }}
                    />
                  </Box>
                )}
                
                {(chosenProduct as any).carYear && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Year:
                    </Typography>
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {(chosenProduct as any).carYear}
                    </Typography>
                  </Box>
                )}
                
                {(chosenProduct as any).carColor && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Color:
                    </Typography>
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {(chosenProduct as any).carColor}
                    </Typography>
                  </Box>
                )}
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Transmission:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {(chosenProduct as any).carTransmission || (chosenProduct as any).transmission || 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Engine (cc):
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {((chosenProduct as any).carEngine || (chosenProduct as any).engine || (chosenProduct as any).engineCc)
                      ? `${(chosenProduct as any).carEngine || (chosenProduct as any).engine || (chosenProduct as any).engineCc} cc` 
                      : 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Fuel:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {(chosenProduct as any).carFuel || (chosenProduct as any).fuel || 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    State:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {(chosenProduct as any).carState || (chosenProduct as any).state || (chosenProduct as any).productStatus || 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Type:
                  </Typography>
                  {((chosenProduct as any).carType || (chosenProduct as any).carCollection) ? (
                    <Chip 
                      label={(chosenProduct as any).carType || (chosenProduct as any).carCollection}
                      size="small"
                      sx={{ bgcolor: '#1976d2', color: 'white', fontWeight: 'bold' }}
                    />
                  ) : (
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      N/A
                    </Typography>
                  )}
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Mileage:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {((chosenProduct as any).carMileage !== undefined && (chosenProduct as any).carMileage !== null)
                      ? `${(chosenProduct as any).carMileage.toLocaleString()} miles`
                      : '0 miles'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Left Count:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1, fontWeight: 'bold', color: '#2e7d32' }}>
                    {((chosenProduct as any).carLeftCount !== undefined && (chosenProduct as any).carLeftCount !== null) ||
                     ((chosenProduct as any).productLeftCount !== undefined && (chosenProduct as any).productLeftCount !== null)
                      ? `${(chosenProduct as any).carLeftCount || (chosenProduct as any).productLeftCount} units`
                      : 'N/A'}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                    Views:
                  </Typography>
                  <Typography variant="body1" sx={{ flex: 1 }}>
                    {chosenProduct?.carViews ?? 0}
                  </Typography>
                </Box>
                
                {chosenProduct?.createdAt && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Listed Date:
                    </Typography>
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {new Date(chosenProduct.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
                
                {chosenProduct?.updatedAt && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold', minWidth: '140px' }}>
                      Updated Date:
                    </Typography>
                    <Typography variant="body1" sx={{ flex: 1 }}>
                      {new Date(chosenProduct.updatedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>

            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Rating name="half-rating" defaultValue={4} precision={0.5} />
              <Stack direction="row" alignItems="center" spacing={1}>
                <RemoveRedEyeIcon sx={{ color: '#757575' }} />
                <Typography variant="body2" color="text.secondary">{chosenProduct?.carViews}</Typography>
              </Stack>
              {chosenProduct?.createdAt && (
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  Listed: {new Date(chosenProduct.createdAt).toLocaleDateString()}
                </Typography>
              )}
            </Stack>

            <Typography variant="body1" sx={{ color: '#444', mb: 3, lineHeight: 1.7 }}>
              {chosenProduct?.carDesc || 'No description available.'}
            </Typography>
            <Divider height="1" width="100%" bg="#e0e0e0" />

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
              <Box>
                {hasDiscount ? (
                  <Stack direction="column" spacing={0.5}>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#9e9e9e', 
                        textDecoration: 'line-through',
                        fontSize: '1rem'
                      }}
                    >
                      ${chosenProduct.carPrice.toLocaleString()}
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#2e7d32', fontWeight: 'bold' }}>
                      ${discountedPrice.toLocaleString()}
                    </Typography>
                  </Stack>
                ) : (
                  <Typography variant="h5" sx={{ color: '#2e7d32', fontWeight: 'bold' }}>
                    ${chosenProduct?.carPrice?.toLocaleString?.() ?? chosenProduct?.carPrice ?? ''}
                  </Typography>
                )}
              </Box>
              <MuiButton
                onClick={(e) => {
                  onAdd({
                    _id: chosenProduct._id,
                    quantity: 1,
                    name: chosenProduct.carName,
                    price: hasDiscount ? discountedPrice : chosenProduct.carPrice,
                    image: chosenProduct.carImages[0],
                  });
                  e.stopPropagation();
                }}
                variant="contained"
                size="large"
                sx={{ borderRadius: 2, px: 3, backgroundColor: '#1b2339', '&:hover': { backgroundColor: '#2a3554' } }}
              >
                Add To Basket
              </MuiButton>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}
