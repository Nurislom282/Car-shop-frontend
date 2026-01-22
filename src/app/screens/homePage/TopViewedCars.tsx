import React from "react";
import { Box, Container, Stack } from "@mui/material";

import { CssVarsProvider } from "@mui/joy/styles";
import Card from "@mui/joy/Card";
import CardCover from "@mui/joy/CardCover";
import CardContent from "@mui/joy/CardContent";
import Typography from "@mui/joy/Typography";
import CardOverflow from "@mui/joy/CardOverflow";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";

import { Car } from "../../../lib/types/car";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { serverApi } from "../../../lib/config";
import { retriveTopViewedCars } from "./selector";

const topViewedCarsRetriver = createSelector(
  retriveTopViewedCars,
  (topViewedCars) => ({ topViewedCars })
);

export default function TopViewedCars() {
  const { topViewedCars } = useSelector(topViewedCarsRetriver);
  const carsList: Car[] = Array.isArray(topViewedCars) ? topViewedCars : [];
  return (
    <div className="popular-dishes-frame">
      <Container>
        <Stack className="popular-sction">
          <Box className="category-title">Top Viewed Cars</Box>
          <Stack className="cards-frame">
            {carsList.length !== 0 ? (
              carsList.slice(0, 4).map((car: Car) => {
                const carImage = `${serverApi}/${car.carImages[0]}`;
                return (
                  <CssVarsProvider key={car._id}>
                    <Card 
                      className={"card"}
                      sx={{
                        transition: 'transform 0.3s, box-shadow 0.3s',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: '0 12px 20px rgba(0,0,0,0.2)',
                          '& .car-details': {
                            opacity: 1,
                            transform: 'translateY(0)',
                          },
                          '& .car-badges': {
                            opacity: 1,
                            transform: 'translateY(0)',
                          },
                          '& .car-name': {
                            opacity: 1,
                            transform: 'translateY(0)',
                          }
                        },
                        borderRadius: '12px',
                        overflow: 'hidden',
                      }}
                    >
                      <CardCover>
                        <img
                          src={carImage}
                          alt="Car"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </CardCover>
                      <CardCover 
                        className={"card-cover"} 
                        sx={{
                          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 20%, rgba(0,0,0,0) 70%)',
                        }}
                      />

                      {/* Top overlay badges for views and price */}
                      <CardContent
                        className="car-badges"
                        sx={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          right: 12,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          pointerEvents: 'none',
                          opacity: 0,
                          transform: 'translateY(-10px)',
                          transition: 'opacity 0.3s ease, transform 0.3s ease',
                        }}
                      >
                        <Typography
                          startDecorator={<VisibilityIcon sx={{ color: '#64b5f6' }} />}
                          sx={{
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            color: 'white',
                            px: 1.2,
                            py: 0.6,
                            borderRadius: '16px',
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                          }}
                        >
                          {car.carViews}
                        </Typography>
                        <Typography
                          startDecorator={<AttachMoneyIcon sx={{ color: '#81c784' }} />}
                          sx={{
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            color: 'white',
                            px: 1.2,
                            py: 0.6,
                            borderRadius: '16px',
                            fontWeight: 700,
                            fontSize: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                          }}
                        >
                          {car.carPrice.toLocaleString()}
                        </Typography>
                      </CardContent>

                      {/* Bottom title */}
                      <CardContent 
                        className="car-name"
                        sx={{ 
                          justifyContent: "flex-end", 
                          pb: 2,
                          opacity: 0,
                          transform: 'translateY(10px)',
                          transition: 'opacity 0.3s ease, transform 0.3s ease',
                        }}
                      >
                        <Stack
                          flexDirection={"row"}
                          justifyContent={"center"}
                          alignItems={"center"}
                        >
                          <Typography
                            level="title-lg"
                            sx={{
                              fontWeight: 700,
                              color: "white",
                              textShadow: "0 2px 6px rgba(0,0,0,0.6)",
                              letterSpacing: 0.5,
                              fontSize: '1.35rem',
                            }}
                          >
                            {car.carName}
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  </CssVarsProvider>
                );
              })
            ) : (
              <Box className="no-data">Top viewed cars are not available!</Box>
            )}
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}