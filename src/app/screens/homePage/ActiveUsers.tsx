import React from "react";
import { Box, Stack, Container } from "@mui/material";
import Card from "@mui/joy/Card";
import { CssVarsProvider } from "@mui/joy/styles";
import { Typography, AspectRatio } from "@mui/joy";
import CardOverflow from "@mui/joy/CardOverflow";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

/** REDUX **/
import { createSelector } from "reselect";
import { useSelector } from "react-redux";

/** MANTIQLAR **/
import { retriveTopUsers } from "./selector";
import { Member } from "../../../lib/types/member";
import { serverApi, normalizeMemberImagePath } from "../../../lib/config";

SwiperCore.use([Autoplay, Navigation, Pagination]);

/** REDUX SLICE & SELECTOR **/
const topUsersRetriver = createSelector(retriveTopUsers, (topUsers) => ({
  topUsers,
}));

export default function ActiveUsers() {
  const { topUsers } = useSelector(topUsersRetriver);
  return (
    <div className={"active-users-frame"}>
      <Container>
        <Stack className={"main"}>
          <Box className={"category-title"}>Active Users</Box>
          {Array.isArray(topUsers) && topUsers.length > 0 ? (
            <>
              <Box sx={{ width: '100%', marginBottom: '10px' }}>
                <Swiper
                  className={"active-users-swiper"}
                  slidesPerView={4}
                  spaceBetween={20}
                  navigation={{
                    nextEl: ".active-users-button-next",
                    prevEl: ".active-users-button-prev",
                  }}
                  pagination={{
                    el: ".active-users-pagination",
                    clickable: true,
                  }}
                  autoplay={{
                    delay: 1000,
                    disableOnInteraction: false,
                  }}
                  breakpoints={{
                    320: {
                      slidesPerView: 2,
                      spaceBetween: 10
                    },
                    640: {
                      slidesPerView: 3,
                      spaceBetween: 15
                    },
                    1024: {
                      slidesPerView: 4,
                      spaceBetween: 20
                    }
                  }}
                  style={{ width: '100%', height: 'auto' }}
                >
                {topUsers.map((member: Member) => {
                  const normalizedPath = normalizeMemberImagePath(member.memberImage);
                  const imagePath = normalizedPath ? `${serverApi}${normalizedPath}` : "/icons/default-user.svg";
                  return (
                    <SwiperSlide key={member._id}>
                      <CssVarsProvider>
                        <Card className="card">
                          <CardOverflow>
                            <AspectRatio ratio="1">
                              <img
                                src={imagePath}
                                alt={`${member.memberNick}-image`}
                              />
                            </AspectRatio>
                          </CardOverflow>

                          <Typography className={"member-nickname"}>
                            {member.memberNick}
                          </Typography>
                        </Card>
                      </CssVarsProvider>
                    </SwiperSlide>
                  );
                })}
                </Swiper>
              </Box>
              <Box className={"active-users-navigation"}>
                <img
                  className={"active-users-button-prev"}
                  src={"/icons/arrow-right.svg"}
                  style={{ transform: "rotate(180deg)" }}
                  alt="Previous"
                />
                <div className={"active-users-pagination"}></div>
                <img
                  className={"active-users-button-next"}
                  src={"/icons/arrow-right.svg"}
                  alt="Next"
                />
              </Box>
            </>
          ) : (
            <Box className="no-data">No Active Users Yet!</Box>
          )}
        </Stack>
      </Container>
    </div>
  );
}
