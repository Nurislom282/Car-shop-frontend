import React from "react";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Stack, Typography } from "@mui/material";
import Button from "@mui/material/Button";

/** REDUX **/
import { createSelector } from "reselect";
import { useSelector } from "react-redux";

/** MANTIQLAR **/
import { retrivePausedOrders } from "./selector";
import { Messages, serverApi } from "../../../lib/config";
import { Order, OrderItem, OrderUpdateInput } from "../../../lib/types/order";
import { Car } from "../../../lib/types/car";
import { CarCollection } from "../../../lib/enums/car.enum";
import { T } from "../../../lib/types/common";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/OrderService";

/** REDUX SLICE & SELECTOR **/
const pausedOrdersRetriver = createSelector(
  retrivePausedOrders,
  (pausedOrders) => ({ pausedOrders })
);

interface PausedOrdersProps {
  setValue: (input: string) => void;
}

export default function PausedOrders(props: PausedOrdersProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const { pausedOrders } = useSelector(pausedOrdersRetriver);

  /** HANDLERS **/

  const deleteOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const orderId = e.target.value;
      const input: OrderUpdateInput = {
        orderId: orderId,
        orderStatus: OrderStatus.DELETE,
      };

      const confirmation = window.confirm("Do you want to delete the order?");
      if (confirmation) {
        const order = new OrderService();
        order.updateOrder(input);
        setOrderBuilder(new Date());
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  const proccesOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      setValue("2");
      const orderId = e.target.value;
      const input: OrderUpdateInput = {
        orderId: orderId,
        orderStatus: OrderStatus.PROCESS,
      };

      const confirmation = window.confirm(
        "Do you want to proceed with payment?"
      );
      if (confirmation) {
        const order = new OrderService();
        order.updateOrder(input);
        setOrderBuilder(new Date());
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  return (
    <TabPanel value={"1"}>
      <Stack>
        {pausedOrders?.map((order: Order) => {
          return (
            <Box key={order._id} className={"order-main-box"}>
              <Box className="order-box-scroll">
                {order?.orderItems?.map((item: OrderItem) => {
                  const car: Car | undefined = order.car_data?.filter(
                    (ele: Car) => item.carId === ele._id
                  )[0];
                  
                  if (!car) return null;
                  
                  const firstImage = car.carImages && car.carImages.length > 0 ? car.carImages[0] : null;
                  const imagePath = firstImage ? `${serverApi}/${firstImage}` : "/icons/noimage-list.svg";
                  const carName = car.carName || "Unknown Car";
                  
                  console.log('Car image:', { carName, imagePath, carImages: car.carImages, firstImage });
                  
                  return (
                    <Box key={item._id} className={"order-name-price"}>
                      <Box
                        sx={{
                          position: 'relative',
                          width: 120,
                          height: 80,
                          minWidth: 120,
                          borderRadius: 2,
                          overflow: 'hidden',
                          flexShrink: 0,
                          backgroundColor: '#f5f5f5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img 
                          src={imagePath} 
                          className={"order-dish-img"} 
                          alt={carName}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                          onError={(e: any) => {
                            console.error('Image failed to load:', imagePath);
                            e.target.src = "/icons/noimage-list.svg";
                          }}
                          onLoad={() => {
                            console.log('Image loaded successfully:', imagePath);
                          }}
                        />
                      </Box>
                      <Stack
                        sx={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          minWidth: 0,
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <p className={"title-dish"}>{carName}</p>
                          {car.carModel && (
                            <Typography variant="caption" sx={{ color: '#757575', display: 'block' }}>
                              {car.carModel} {car.carYear && `(${car.carYear})`}
                            </Typography>
                          )}
                        </Box>
                        <Box className={"price-box"}>
                          <p>${item.itemPrice}</p>
                          <img src={"/icons/close.svg"} alt="x" />
                          <p>{item.itemQuantity}</p>
                          <img src={"/icons/pause.svg"} alt="=" />
                          <p style={{ marginLeft: "15px" }}>
                            ${item.itemQuantity * item.itemPrice}
                          </p>
                        </Box>
                      </Stack>
                    </Box>
                  );
                })}
              </Box>

              <Box className={"total-price-box"}>
                <Box className={"box-total"}>
                  <p>Product price</p>
                  <p>${order.orderTotal - order.orderDelivery}</p>
                  <img src={"/icons/plus.svg"} style={{ marginLeft: "20px" }} />
                  <p>${order.orderDelivery}</p>
                  <img
                    src={"/icons/pause.svg"}
                    style={{ marginLeft: "20px" }}
                  />
                  <p>Total</p>
                  <p>${order.orderTotal}</p>
                </Box>
                <Button
                  value={order._id}
                  variant="contained"
                  color="secondary"
                  className={"cancel-button"}
                  onClick={deleteOrderHandler}
                >
                  Cancel
                </Button>
                <Button
                  value={order._id}
                  variant="contained"
                  className={"pay-button"}
                  onClick={proccesOrderHandler}
                >
                  Payment
                </Button>
              </Box>
            </Box>
          );
        })}

        {(!pausedOrders || pausedOrders.length === 0) && (
          <Box
            display={"flex"}
            flexDirection={"column"}
            justifyContent={"center"}
            alignItems={"center"}
            sx={{ py: 8 }}
          >
            <img
              src="/icons/noimage-list.svg"
              style={{ width: 200, height: 200, opacity: 0.5 }}
              alt="No orders"
            />
            <Typography variant="h6" sx={{ mt: 2, color: '#757575' }}>
              No paused orders
            </Typography>
          </Box>
        )}
      </Stack>
    </TabPanel>
  );
}
