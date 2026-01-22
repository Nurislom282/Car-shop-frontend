import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import styled from "styled-components";

const Footers = styled.div`
  width: 100%;
  height: auto;
  min-height: 400px;
  display: flex;
  background: #1a2238;
  background-size: cover;
  padding: 60px 0 40px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
`;

export default function Footer() {
  const authMember = null;

  return (
    <Footers>
      <Container>
        <Stack flexDirection={"row"} sx={{ mt: "30px" }} justifyContent="space-between" flexWrap="wrap">
          <Stack flexDirection={"column"} style={{ width: "340px", marginBottom: "30px" }}>
            <Box>
              <img width={"250px"} src={"/icons/car.png"} alt="TURBOCARS Logo" />
            </Box>
            <Box className={"foot-desc-txt"}>
              The best Luxury Car Showroom in all around the world
            </Box>
          </Stack>
          
          <Stack marginBottom="30px" minWidth="150px">
            <Box>
              <Box className={"foot-category-title"}>Sections</Box>
              <Box className={"foot-category-link"}>
                <Link to="/">Home</Link>
                <Link to="/vehicles">Vehicles</Link>
                <Link to="/products">Products</Link>
                <Link to="/help">Help</Link>
              </Box>
            </Box>
          </Stack>

          <Stack marginBottom="30px" minWidth="200px">
            <Box>
              <Box className={"foot-category-title"}>Find us</Box>
              <Box
                flexDirection={"column"}
                sx={{ mt: "20px" }}
                className={"foot-category-link"}
                justifyContent={"space-between"}
              >
                <Box flexDirection={"row"} className={"find-us"}>
                  <span>L.</span>
                  <div>Downtown, UAE</div>
                </Box>
                <Box className={"find-us"}>
                  <span>P.</span>
                  <div>+998 93 651 81 23</div>
                </Box>
                <Box className={"find-us"}>
                  <span>E.</span>
                  <div>anurislom425@gmail.com</div>
                </Box>
                <Box className={"find-us"}>
                  <span>H.</span>
                  <div>Visit 24 hours</div>
                </Box>
              </Box>
            </Box>
          </Stack>
        </Stack>

        <Box className="sns-context" sx={{ mt: 2, justifyContent: 'center' }}>
          <img src={"/icons/facebook.svg"} alt="Facebook" />
          <img src={"/icons/twitter.svg"} alt="Twitter" />
          <img src={"/icons/instagram.svg"} alt="Instagram" />
          <img src={"/icons/youtube.svg"} alt="YouTube" />
        </Box>
        <Stack
          style={{ border: "1px solid #C5C8C9", width: "100%", opacity: "0.3" }}
          sx={{ mt: "40px" }}
        ></Stack>
        <Stack className={"copyright-txt"} alignItems="center" sx={{ mt: "20px" }}>
          © Copyright Devex Global, All rights reserved.
        </Stack>
      </Container>
    </Footers>
  );
}
