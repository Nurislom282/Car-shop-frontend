import React, { ChangeEvent, useEffect, useState, useRef, useMemo } from "react";
import {
  Box,
  Button,
  Container,
  Pagination,
  PaginationItem,
  Stack,
  Chip,
  Card,
  CardMedia,
  CardContent,
  Typography,
  InputBase,
  Paper,
  Modal,
  IconButton,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import Badge from "@mui/material/Badge";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearIcon from "@mui/icons-material/Clear";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ViewListIcon from "@mui/icons-material/ViewList";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";

/** REDUX **/
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { retriveVehicles, retriveBrand } from "./selector";
/** MANTIQLAR **/
import { setBrand, setCars } from "./slice";
import ProductService from "../../services/ProductService";
import BrandService from "../../services/BrandService";
import { serverApi } from "../../../lib/config";
import { useHistory, useRouteMatch, useParams } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { Car, CarInquiry, Brand } from "../../../lib/types/car";
import { CarCollection } from "../../../lib/enums/car.enum";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setCars: (data: Car[]) => dispatch(setCars(data)),
  setBrand: (data: Brand[]) => dispatch(setBrand(data)),
});
const ProductsRetriver = createSelector(retriveVehicles, retriveBrand, (vehicles, brands) => ({
  vehicles,
  brands,
}));

interface ProductsProps {
  onAdd: (item: CartItem) => void;
}

export default function Products(props: ProductsProps) {
  const { onAdd } = props;
  const { setCars, setBrand } = actionDispatch(useDispatch());
  const { vehicles, brands } = useSelector(ProductsRetriver);
  const vehiclesList: Car[] = Array.isArray(vehicles) ? vehicles : [];
  const brandsList: Brand[] = Array.isArray(brands) ? brands : [];
  const [total, setTotal] = useState<number>(0);
  const [productSearch, setProductSearch] = useState<CarInquiry>({
    page: 1,
    limit: 6,
    order: "createdAt",
    search: "",
  });
  const [searchText, setSearchText] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [quickViewCar, setQuickViewCar] = useState<Car | null>(null);
  const [quickViewImageIdx, setQuickViewImageIdx] = useState<number>(0);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const history = useHistory();
  const productsMatch = useRouteMatch();
  const params = useParams<{ brandId?: string; productId?: string }>();
  const urlBrandId = params.brandId;
  const prevSearchRef = useRef<string>('');
  const isInitialMount = useRef<boolean>(true);

  // Memoize search params to prevent unnecessary API calls
  const searchKey = useMemo(() => {
    return JSON.stringify({
      page: productSearch.page,
      limit: productSearch.limit,
      order: productSearch.order,
      search: productSearch.search,
      brandId: productSearch.brandId,
      carCollection: (productSearch as any).carCollection,
      urlBrandId
    });
  }, [productSearch.page, productSearch.limit, productSearch.order, productSearch.search, productSearch.brandId, (productSearch as any).carCollection, urlBrandId]);

  useEffect(() => {
    // Skip if search key hasn't changed
    if (prevSearchRef.current === searchKey && !isInitialMount.current) {
      return;
    }
    prevSearchRef.current = searchKey;
    isInitialMount.current = false;

    const product = new ProductService();
    
    // Use dedicated /car/brand/:brandId endpoint if brandId is in URL
    if (urlBrandId) {
      product
        .getCarsByBrand(urlBrandId, productSearch.page, productSearch.limit, productSearch.order)
        .then((data) => {
          setCars(data.cars);
          setTotal(data.total ?? 0);
        })
        .catch((err) => {
          console.log("Error fetching cars by brand:", err);
          // Fallback to regular getProducts if brand endpoint fails
          product
            .getProducts(productSearch)
            .then((data) => {
              setCars(data.cars);
              setTotal(data.total ?? 0);
            })
            .catch((err2) => console.log(err2));
        });
    } else {
      // Use regular getProducts endpoint for other filters
      product
        .getProducts(productSearch)
        .then((data) => {
          setCars(data.cars);
          setTotal(data.total ?? 0);
        })
        .catch((err) => console.log(err));
    }
  }, [searchKey, urlBrandId]);

  const brandsFetched = useRef<boolean>(false);

  useEffect(() => {
    // Only fetch brands once if not already loaded
    if (!brandsFetched.current && (!brands || brands.length === 0)) {
      brandsFetched.current = true;
      const brandService = new BrandService();
      brandService
        .getAllBrands()
        .then((data) => setBrand(data))
        .catch((err) => {
          console.log(err);
          brandsFetched.current = false; // Reset on error to allow retry
        });
    }
  }, [brands, setBrand]);

  useEffect(() => {
    // Only update if searchText actually changed and is empty
    if (searchText === "" && productSearch.search !== "") {
      setProductSearch(prev => ({
        ...prev,
        search: "",
        page: 1,
      }));
    }
  }, [searchText]);
  
  // Initialize brand filter from URL if present
  useEffect(() => {
    if (urlBrandId && urlBrandId !== selectedBrand) {
      setSelectedBrand(urlBrandId);
      setProductSearch(prev => ({
        ...prev,
        brandId: urlBrandId,
        page: 1,
      }));
    } else if (!urlBrandId && selectedBrand && !history.location.pathname.includes('/car/brand/')) {
      // Clear brand filter if URL doesn't have brandId and we're not on a brand route
      setSelectedBrand("");
      setProductSearch(prev => {
        const newSearch = { ...prev };
        delete (newSearch as any).brandId;
        return { ...newSearch, page: 1 };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlBrandId, history.location.pathname]);
  
  /* HANDLERS */
  const searchCollectionHandler = (collection: CarCollection | "ALL") => {
    productSearch.page = 1;
    if (collection === "ALL") {
      if ((productSearch as any).carCollection) {
        delete (productSearch as any).carCollection;
      }
    } else {
      productSearch.carCollection = collection;
    }
    // Reset brand filter when switching vehicle type to avoid empty results
    if ((productSearch as any).brandId) {
      delete (productSearch as any).brandId;
    }
    setSelectedBrand("");
    setProductSearch({ ...productSearch });
  };

  const searchOrderHandler = (order: string) => {
    productSearch.page = 1;
    productSearch.order = order;
    setProductSearch({ ...productSearch });
  };

  const searchProductsHandler = () => {
    productSearch.page = 1;
    productSearch.search = searchText;
    setProductSearch({ ...productSearch });
  };

  const brandFilterHandler = (brandId: string) => {
    productSearch.page = 1;
    if (selectedBrand === brandId) {
      // toggle off brand filter
      delete (productSearch as any).brandId;
      setSelectedBrand("");
    } else {
      productSearch.brandId = brandId;
      setSelectedBrand(brandId);
    }
    setProductSearch({ ...productSearch });
  };

  const clearFiltersHandler = () => {
    setProductSearch({
      page: 1,
      limit: 8,
      order: "createdAt",
      search: "",
    });
    setSearchText("");
    setSelectedBrand("");
  };

  const toggleWishlist = (id: string) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const paginationHandler = (e: ChangeEvent<any>, value: number) => {
    productSearch.page = value;
    setProductSearch({ ...productSearch });
  };

  const chooseDishHandler = (id: string) => {
    history.push(`/car/${id}`);
  };

  return (
    <Box sx={{ backgroundColor: '#f8f9fa' }}>
      <Container maxWidth="xl" sx={{ pt: 4, pb: 2 }}>
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h3" 
            component="h1" 
            sx={{ 
              textAlign: 'center', 
              mb: 4, 
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Luxury Vehicles
          </Typography>
          
          {/* Brands Section */}
          {brandsList.length > 0 && (
            <Box sx={{ mb: 4 }}>
              <Typography 
                variant="h5" 
                component="h2" 
                sx={{ 
                  textAlign: 'center', 
                  mb: 2, 
                  fontWeight: 'bold',
                  color: '#333'
                }}
              >
                Brands
              </Typography>
              <Paper 
                elevation={2} 
                sx={{ 
                  p: 2, 
                  borderRadius: 3,
                  background: 'white'
                }}
              >
                <Stack 
                  direction="row" 
                  spacing={2} 
                  sx={{ 
                    overflowX: 'auto',
                    pb: 1,
                    '&::-webkit-scrollbar': {
                      height: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                      background: '#f1f1f1',
                      borderRadius: '4px',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#888',
                      borderRadius: '4px',
                      '&:hover': {
                        background: '#555',
                      },
                    },
                  }}
                >
                  <Chip
                    label="ALL"
                    onClick={() => history.push('/vehicles')}
                    color={!selectedBrand && !urlBrandId && !productSearch.carCollection ? "primary" : "default"}
                    variant={!selectedBrand && !urlBrandId && !productSearch.carCollection ? "filled" : "outlined"}
                    sx={{ 
                      minWidth: 100,
                      cursor: 'pointer',
                      height: 60,
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                      '&:hover': {
                        backgroundColor: !selectedBrand && !productSearch.carCollection ? undefined : 'rgba(25, 118, 210, 0.08)'
                      }
                    }}
                  />
                  {brandsList.map((brand) => {
                    const getImageUrl = (imagePath: string) => {
                      if (!imagePath) return undefined;
                      // Extract filename from path like "uploads/members/filename.jpeg"
                      // The /members/image endpoint expects just the filename
                      const filename = imagePath.split('/').pop() || imagePath;
                      return `${serverApi}/members/${filename}`;
                    };
                    const imageSrc = brand.brandImage ? getImageUrl(brand.brandImage) : undefined;
                    return (
                      <Chip
                        key={brand._id}
                        label={brand.brandName}
                        onClick={() => history.push(`/car/brand/${brand._id}`)}
                        color={selectedBrand === brand._id || urlBrandId === brand._id ? "primary" : "default"}
                        variant={selectedBrand === brand._id || urlBrandId === brand._id ? "filled" : "outlined"}
                        avatar={imageSrc ? (
                          <img 
                            src={imageSrc} 
                            alt={brand.brandName} 
                            style={{ 
                              width: 40, 
                              height: 40, 
                              borderRadius: '50%',
                              objectFit: 'cover'
                            }} 
                          />
                        ) : undefined}
                        sx={{ 
                          minWidth: 120,
                          height: 60,
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: 'bold',
                          '&:hover': { 
                            backgroundColor: selectedBrand === brand._id || urlBrandId === brand._id ? undefined : 'rgba(25, 118, 210, 0.08)' 
                          }
                        }}
                      />
                    );
                  })}
                </Stack>
              </Paper>
            </Box>
          )}
          
          {/* Search and Filter Controls */}
          <Paper 
            elevation={3} 
            sx={{ 
              p: 3, 
              mb: 3, 
              borderRadius: 3,
              background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)'
            }}
          >
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
              {/* Search Bar */}
              <Paper
                component="form"
                sx={{
                  p: '2px 4px',
                  display: 'flex',
                  alignItems: 'center',
                  width: { xs: '100%', md: '400px' },
                  borderRadius: 2,
                  border: '2px solid #e0e0e0',
                  '&:hover': { borderColor: '#1976d2' },
                  '&:focus-within': { borderColor: '#1976d2' }
                }}
              >
                <InputBase
                  sx={{ ml: 1, flex: 1 }}
                  placeholder="Search vehicles..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") searchProductsHandler();
                  }}
                />
                <Button
                  variant="contained"
                  onClick={searchProductsHandler}
                  sx={{ 
                    borderRadius: 2,
                    background: 'linear-gradient(45deg, #1976d2, #42a5f5)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #1565c0, #1976d2)',
                    }
                  }}
                >
                  <SearchIcon />
                </Button>
              </Paper>

              {/* Filter Toggle */}
              <Button
                variant="outlined"
                startIcon={<FilterListIcon />}
                onClick={() => setShowFilters(!showFilters)}
                sx={{ 
                  borderRadius: 2,
                  borderColor: '#1976d2',
                  color: '#1976d2',
                  '&:hover': {
                    borderColor: '#1565c0',
                    backgroundColor: 'rgba(25, 118, 210, 0.04)'
                  }
                }}
              >
                Filters
              </Button>

              {/* View Toggle */}
              <Stack direction="row" spacing={1} alignItems="center">
                <IconButton
                  aria-label="Grid view"
                  onClick={() => setViewMode("grid")}
                  color={viewMode === "grid" ? "primary" : "default"}
                >
                  <ViewModuleIcon />
                </IconButton>
                <IconButton
                  aria-label="List view"
                  onClick={() => setViewMode("list")}
                  color={viewMode === "list" ? "primary" : "default"}
                >
                  <ViewListIcon />
                </IconButton>
              </Stack>

              {/* Clear Filters */}
              <Button
                variant="text"
                startIcon={<ClearIcon />}
                onClick={clearFiltersHandler}
                sx={{ color: '#666' }}
              >
                Clear
              </Button>
            </Stack>
          </Paper>

          {/* Filter Panel */}
          {showFilters && (
            <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, color: '#333' }}>
                Filter Options
              </Typography>
              
              {/* Car Type Filters */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
                  Vehicle Type
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {["ALL", ...Object.values(CarCollection)].map((type) => (
                    <Chip
                      key={type}
                      label={type.toUpperCase()}
                      onClick={() => searchCollectionHandler(type as any)}
                      color={(!productSearch.carCollection && type === "ALL") || productSearch.carCollection === type ? "primary" : "default"}
                      variant={(!productSearch.carCollection && type === "ALL") || productSearch.carCollection === type ? "filled" : "outlined"}
                      sx={{ 
                        mb: 1,
                        '&:hover': { 
                          backgroundColor: productSearch.carCollection === type ? undefined : 'rgba(25, 118, 210, 0.08)' 
                        }
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              {/* Sort Options */}
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
                  Sort By
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant={productSearch.order === "createdAt" ? "contained" : "outlined"}
                    onClick={() => searchOrderHandler("createdAt")}
                    size="small"
                  >
                    Newest
                  </Button>
                  <Button
                    variant={productSearch.order === "carPrice" ? "contained" : "outlined"}
                    onClick={() => searchOrderHandler("carPrice")}
                    size="small"
                  >
                    Price
                  </Button>
                  <Button
                    variant={productSearch.order === "carViews" ? "contained" : "outlined"}
                    onClick={() => searchOrderHandler("carViews")}
                    size="small"
                  >
                    Views
                  </Button>
                </Stack>
              </Box>
            </Paper>
          )}
        </Box>

        {/* Vehicle Grid/List */}
        <Box
          sx={{
            display: viewMode === 'grid' ? 'grid' : 'flex',
            flexDirection: viewMode === 'list' ? 'column' : undefined,
            gridTemplateColumns: viewMode === 'grid' ? {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            } : undefined,
            gap: 3,
          }}
        >
          {vehiclesList.length !== 0 ? (
            vehiclesList.map((vehicle: Car) => {
              const imagePath = `${serverApi}/${vehicle.carImages[0]}`;
              const discountPercent: number | undefined = (vehicle as any).carDeiscount ?? (vehicle as any).carDiscount ?? (vehicle as any).discount;
              const hasDiscount = typeof discountPercent === 'number' && discountPercent > 0;
              const discountedPrice = hasDiscount
                ? Math.max(0, Math.round(vehicle.carPrice * (1 - (discountPercent as number) / 100)))
                : vehicle.carPrice;
              return (
                <Box key={vehicle._id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: viewMode === 'list' ? 'row' : 'column',
                      borderRadius: 3,
                      overflow: 'hidden',
                      transition: 'all 0.3s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                      },
                      cursor: 'pointer'
                    }}
                    onClick={() => chooseDishHandler(vehicle._id)}
                  >
                    <Box sx={{ position: 'relative', minWidth: viewMode === 'list' ? 280 : undefined }}>
                      <CardMedia
                        component="img"
                        height={viewMode === 'list' ? 180 : 200}
                        image={imagePath}
                        alt={vehicle.carName}
                        sx={{ objectFit: 'cover' }}
                      />
                      {hasDiscount && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: 0,
                            height: 0,
                            borderTop: '56px solid #d32f2f',
                            borderRight: '56px solid transparent',
                          }}
                        >
                          {/* corner ribbon */}
                        </Box>
                      )}
                      {hasDiscount && (
                        <Typography
                          sx={{
                            position: 'absolute',
                            top: 6,
                            left: 6,
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '0.8rem',
                          }}
                        >
                          -{discountPercent}%
                        </Typography>
                      )}
                      <Chip
                        label={`$${(hasDiscount ? discountedPrice : vehicle.carPrice).toLocaleString()}`}
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          backgroundColor: 'rgba(255, 152, 0, 0.9)',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '0.875rem'
                        }}
                      />
                      <Button
                        sx={{
                          position: 'absolute',
                          bottom: 12,
                          right: 12,
                          minWidth: 'auto',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(25, 118, 210, 0.9)',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: 'rgba(25, 118, 210, 1)',
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAdd({
                            _id: vehicle._id,
                            quantity: 1,
                            name: vehicle.carName,
                            price: hasDiscount ? discountedPrice : vehicle.carPrice,
                            image: vehicle.carImages && vehicle.carImages.length > 0 ? vehicle.carImages[0] : '',
                          });
                        }}
                      >
                        <img
                          src="/icons/shopping-cart.svg"
                          alt="Add to cart"
                          style={{ width: 20, height: 20 }}
                        />
                      </Button>
                      <Button
                        sx={{
                          position: 'absolute',
                          bottom: 12,
                          right: 60,
                          minWidth: 'auto',
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: 'rgba(0, 0, 0, 0.6)',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Badge
                          badgeContent={vehicle.carViews}
                          color="secondary"
                        >
                          <RemoveRedEyeIcon sx={{ color: 'white' }} />
                        </Badge>
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{
                          position: 'absolute',
                          bottom: 12,
                          left: 12,
                          borderRadius: 2,
                          backgroundColor: 'rgba(0,0,0,0.7)'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickViewCar(vehicle);
                          setQuickViewImageIdx(0);
                        }}
                      >
                        Quick View
                      </Button>
                    </Box>
                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                      <Typography
                        variant="h6"
                        component="h3"
                        sx={{
                          fontWeight: 'bold',
                          mb: 1,
                          color: '#333',
                          fontSize: '1.1rem',
                          lineHeight: 1.2
                        }}
                      >
                        {vehicle.carName}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        {vehicle.carModel} • {vehicle.carYear}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <MonetizationOnIcon sx={{ color: '#4caf50', fontSize: 20 }} />
                        {hasDiscount ? (
                          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{ color: '#9e9e9e', textDecoration: 'line-through' }}
                            >
                              ${vehicle.carPrice.toLocaleString()}
                            </Typography>
                            <Typography
                              variant="h6"
                              sx={{ color: '#2e7d32', fontWeight: 'bold', fontSize: '1.2rem' }}
                            >
                              ${discountedPrice.toLocaleString()}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography
                            variant="h6"
                            sx={{
                              color: '#4caf50',
                              fontWeight: 'bold',
                              fontSize: '1.2rem'
                            }}
                          >
                            ${vehicle.carPrice.toLocaleString()}
                          </Typography>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
              );
            })
          ) : (
            <Box
              sx={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                py: 8,
                backgroundColor: 'white',
                borderRadius: 3,
                boxShadow: 1
              }}
            >
              <Typography variant="h5" color="text.secondary">
                No vehicles found
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                Try adjusting your search criteria
              </Typography>
            </Box>
          )}
        </Box>

        {/* Pagination */}
        {total > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 2 }}>
            <Pagination
              count={Math.max(1, Math.ceil(total / productSearch.limit))}
              page={productSearch.page}
              renderItem={(item) => (
                <PaginationItem
                  components={{
                    previous: ArrowBackIcon,
                    next: ArrowForwardIcon,
                  }}
                  {...item}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: '#1976d2',
                      color: 'white',
                      '&:hover': {
                        backgroundColor: '#1565c0',
                      }
                    }
                  }}
                />
              )}
              onChange={paginationHandler}
              sx={{
                '& .MuiPaginationItem-root': {
                  borderRadius: 2,
                  '&:hover': {
                    backgroundColor: 'rgba(25, 118, 210, 0.08)',
                  }
                }
              }}
            />
          </Box>
        )}
      </Container>

      {/* Quick View Modal */}
      <Modal open={!!quickViewCar} onClose={() => setQuickViewCar(null)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 600 },
            bgcolor: 'background.paper',
            borderRadius: 3,
            boxShadow: 24,
            p: 2,
          }}
        >
          {quickViewCar && (() => {
            // Calculate discount using carPrice
            const quickViewDiscountPercent: number | undefined = (quickViewCar as any).carDeiscount ?? (quickViewCar as any).carDiscount ?? (quickViewCar as any).discount;
            const quickViewHasDiscount = typeof quickViewDiscountPercent === 'number' && quickViewDiscountPercent > 0;
            const quickViewDiscountedPrice = quickViewHasDiscount
              ? Math.max(0, Math.round(quickViewCar.carPrice * (1 - (quickViewDiscountPercent as number) / 100)))
              : quickViewCar.carPrice;
            
            return (
              <Stack key={quickViewCar._id} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <img
                    src={`${serverApi}/${quickViewCar.carImages[Math.max(0, Math.min(quickViewImageIdx, quickViewCar.carImages.length - 1))]}`}
                    alt={quickViewCar.carName}
                    style={{ width: '100%', borderRadius: 12, objectFit: 'cover' }}
                  />
                  {quickViewCar.carImages.length > 1 && (
                    <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: 'auto' }}>
                      {quickViewCar.carImages.map((img, idx) => (
                        <Box
                          key={img + idx}
                          sx={{
                            width: 64,
                            height: 48,
                            borderRadius: 1,
                            overflow: 'hidden',
                            border: idx === quickViewImageIdx ? '2px solid #1976d2' : '1px solid #e0e0e0',
                            cursor: 'pointer',
                            flex: '0 0 auto',
                          }}
                          onClick={() => setQuickViewImageIdx(idx)}
                        >
                          <img
                            src={`${serverApi}/${img}`}
                            alt={`thumb-${idx}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {quickViewCar.carName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {quickViewCar.carModel} • {quickViewCar.carYear}
                  </Typography>
                  {quickViewHasDiscount ? (
                    <Box sx={{ mb: 2 }}>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          color: '#9e9e9e', 
                          textDecoration: 'line-through',
                          mb: 0.5
                        }}
                      >
                        ${quickViewCar.carPrice.toLocaleString()}
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#2e7d32', fontWeight: 'bold' }}>
                        ${quickViewDiscountedPrice.toLocaleString()}
                      </Typography>
                      <Chip 
                        label={`-${quickViewDiscountPercent}%`}
                        size="small"
                        sx={{ 
                          mt: 0.5,
                          bgcolor: '#d32f2f', 
                          color: 'white', 
                          fontWeight: 'bold' 
                        }}
                      />
                    </Box>
                  ) : (
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      ${quickViewCar.carPrice.toLocaleString()}
                    </Typography>
                  )}
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="contained"
                      onClick={() => {
                        onAdd({
                          _id: quickViewCar._id,
                          quantity: 1,
                          name: quickViewCar.carName,
                          price: quickViewHasDiscount ? quickViewDiscountedPrice : quickViewCar.carPrice,
                          image: quickViewCar.carImages && quickViewCar.carImages.length > 0 ? quickViewCar.carImages[0] : '',
                        });
                        setQuickViewCar(null);
                      }}
                    >
                      Add to Cart
                    </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      chooseDishHandler(quickViewCar._id);
                      setQuickViewCar(null);
                    }}
                  >
                    View Details
                  </Button>
                </Stack>
              </Box>
            </Stack>
            );
          })()}
        </Box>
      </Modal>
    </Box>
  );
}
