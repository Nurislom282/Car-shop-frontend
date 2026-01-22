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
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

import { Car } from "../../../lib/types/car";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { serverApi } from "../../../lib/config";
import { retriveDiscountedCars } from "./selector";

const discountedCarsRetriver = createSelector(
  retriveDiscountedCars,
  (discountedCars) => ({ discountedCars })
);

export default function DiscountedCars() {
  const { discountedCars } = useSelector(discountedCarsRetriver);
  return (
    <div className="popular-dishes-frame">
      <Container>
        <Stack className="popular-sction">
          <Box className="category-title">Discounted Cars</Box>
          <Stack className="cards-frame">
            {discountedCars.length !== 0 ? (
              discountedCars.slice(0, 4).map((car: Car) => {
                const carImage = `${serverApi}/${car.carImages[0]}`;
                // Calculate discount using carPrice
                const discountPercent: number | undefined = (car as any).carDeiscount ?? (car as any).carDiscount ?? (car as any).discount ?? (car as any).deiscount ?? (car as any).deiscountRate;
                const hasDiscount = typeof discountPercent === 'number' && discountPercent > 0;
                const discountedPrice = hasDiscount
                  ? Math.max(0, Math.round(car.carPrice * (1 - (discountPercent as number) / 100)))
                  : car.carPrice;
                return (
                  <CssVarsProvider key={car._id}>
                    <Card className={"card"}>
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
                      <CardCover className={"card-cover"} />
                      {(() => {
                        const discount =
                          (car as any).carDeiscount ??
                          (car as any).deiscount ??
                          (car as any).deiscountRate ??
                          1;
                        return discount !== null ? (
                          <Box
                            sx={{
                              position: "absolute",
                              top: 8,
                              left: 8,
                              backgroundColor: "rgb(26, 34, 56)",
                              color: "#fff",
                              borderRadius: "16px",
                              padding: "4px 8px",
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              fontWeight: 700,
                              zIndex: 3,
                              boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
                            }}
                          >
                            <LocalOfferIcon sx={{ fontSize: 18 }} />
                            {typeof discount === "number"
                              ? `${discount}% OFF`
                              : `${String(discount)} OFF`}
                          </Box>
                        ) : null;
                      })()}
                      <CardContent sx={{ justifyContent: "flex-end" }}>
                        <Stack
                          flexDirection={"row"}
                          justifyContent={"center"}
                          alignItems={"center"}
                        >
                          <Typography
                            level="title-lg"
                            sx={{
                              fontWeight: 700,
                              color: "neutral.50",
                              textShadow: "0 2px 6px rgba(0,0,0,0.45)",
                              letterSpacing: 0.3,
                            }}
                          >
                            {car.carName}
                          </Typography>
                        </Stack>
                      </CardContent>
                      <CardOverflow
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 1.5,
                          py: 1.5,
                          px: "var(--Card-padding)",
                          borderTop: "1px solid",
                          height: "60px",
                        }}
                      >
                        <Typography
                          startDecorator={<VisibilityIcon />}
                          textColor="neutral.300"
                        >
                          {car.carViews}
                        </Typography>
                        <Typography
                          startDecorator={<AttachMoneyIcon />}
                          textColor="neutral.300"
                        >
                          {hasDiscount ? (
                            <>
                              <span style={{ textDecoration: 'line-through', opacity: 0.6, marginRight: '8px' }}>
                                ${car.carPrice}
                              </span>
                              <span style={{ fontWeight: 'bold', color: '#4caf50' }}>
                                ${discountedPrice}
                              </span>
                            </>
                          ) : (
                            `$${car.carPrice}`
                          )}
                        </Typography>
                      </CardOverflow>
                    </Card>
                  </CssVarsProvider>
                );
              })
            ) : (
              <Box className="no-data">Discounted cars are not available!</Box>
            )}
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
