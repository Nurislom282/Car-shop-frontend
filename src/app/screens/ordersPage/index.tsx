import TabContext from "@mui/lab/TabContext";
import { Box, Button, Container, Stack, Paper, Typography } from "@mui/material";
import { SyntheticEvent, useEffect, useState } from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import LocationOnIcon from "@mui/icons-material/LocationOn";
/** REDUX **/
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";

/** MANTIQLAR **/
import { setPausedOrders, setProcessOrders, setFinishedOrders } from "./slice";

import "../../../css/order.css";
import { Order, OrderIquery } from "../../../lib/types/order";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import { useHistory } from "react-router-dom";
import { memberType } from "../../../lib/enums/member.enum";
import { serverApi, normalizeMemberImagePath } from "../../../lib/config";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

export default function OrdersPage() {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } =
    actionDispatch(useDispatch());
  const { orderBuilder } = useGlobals();
  const [value, setValue] = useState("1");
  const history = useHistory();
  const { authMember } = useGlobals();

  const [orderInquiry, setOrderInquiry] = useState<OrderIquery>({
    page: 1,
    limit: 5,
    orderStatus: OrderStatus.PAUSE,
  });

  useEffect(() => {
    if (!authMember) return;
    
    const order = new OrderService();

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PAUSE })
      .then((data) => setPausedOrders(data))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PROCESS })
      .then((data) => setProcessOrders(data))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.FINISH })
      .then((data) => setFinishedOrders(data))
      .catch((err) => console.log(err));
  }, [orderInquiry, orderBuilder, setPausedOrders, setProcessOrders, setFinishedOrders, authMember]);

  /** HANDLERS **/
  const handleChange = (e: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  if (!authMember) history.push("/");
  return (
    <div className="order-page">
      <Container className="order-container">
        <Stack className="order-left">
          <TabContext value={value}>
            <Box className={"order-nav-frame"}>
              <Box
                sx={{
                  borderBottom: 1,
                  borderColor: "divider",
                  paddingBottom: 3,
                  paddingLeft: 3,
                }}
              >
                <Tabs
                  value={value}
                  onChange={handleChange}
                  aria-label="basic tabs example"
                  className={"table_list"}
                >
                  <Tab label="PAUSED ORDERS" value={"1"} />
                  <Tab label="PROCESS ORDERS" value={"2"} />
                  <Tab label="FINISHED ORDERS" value={"3"} />
                </Tabs>
              </Box>
            </Box>
            <Stack className={"order-main-content"}>
              <PausedOrders setValue={setValue} />
              <ProcessOrders setValue={setValue} />
              <FinishedOrders />
            </Stack>
          </TabContext>
        </Stack>

        <Stack className={"order-right"}>
          <Paper elevation={3} className="user-detail" sx={{ borderRadius: 3, p: 3, bgcolor: '#fff' }}>
            <Stack className="user-image" spacing={2} alignItems="center">
              <img 
                className="user-img" 
                src={
                  authMember?.memberImage
                    ? `${serverApi}${normalizeMemberImagePath(authMember.memberImage)}`
                    : "/icons/default-user.svg"
                }
                alt={authMember?.memberNick || "User"}
              />
              <Typography variant="h5" className={"user-name"} sx={{ fontWeight: 'bold', mt: 1 }}>
                {authMember?.memberNick || "User"}
              </Typography>
              <Typography variant="body2" className={"user-ident"} sx={{ color: '#757575', textTransform: 'uppercase' }}>
                {authMember?.memberType || "USER"}
              </Typography>
            </Stack>

            <Box sx={{ width: '100%', height: '1px', bgcolor: '#e0e0e0', my: 2 }} />

            <Stack className="user-detail-bottom" direction="row" spacing={1} alignItems="center">
              <LocationOnIcon sx={{ color: '#1976d2', fontSize: 20 }} />
              <Typography className="user-location-p" variant="body2">
                {authMember?.memberAdress || "No address provided"}
              </Typography>
            </Stack>
          </Paper>

          <Paper elevation={3} className={"payment-detail"} sx={{ borderRadius: 3, p: 3, bgcolor: '#fff' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center' }}>
              Payment Method
            </Typography>
            <Stack className="card-detail" spacing={2}>
              <Box className="card-number">
                Card Number: **** **** **** 6789
              </Box>
              <Stack className="time" direction="row" spacing={2}>
                <Box className="month-day">07/24</Box>
                <Box className="CVV">CVV: ***</Box>
              </Stack>
              <Box className="customer-name">
                {authMember?.memberNick || "Customer Name"}
              </Box>
            </Stack>
            <Stack className="cards-img" direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
              <img className="cards" src="/icons/western-card.svg" alt="Western Union" />
              <img className="cards" src="/icons/master-card.svg" alt="MasterCard" />
              <img className="cards" src="/icons/paypal-card.svg" alt="PayPal" />
              <img className="cards" src="/icons/visa-card.svg" alt="Visa" />
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </div>
  );
}
