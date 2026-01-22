import React from "react";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Stack, Typography } from "@mui/material";
import Button from "@mui/material/Button";
import moment from "moment";

/** REDUX **/
import { createSelector } from "reselect";
import { useSelector } from "react-redux";

/** MANTIQLAR **/
import { retriveProcessOrders } from "./selector";
import { Messages, serverApi } from "../../../lib/config";
import { Order, OrderItem, OrderUpdateInput } from "../../../lib/types/order";
import { Car } from "../../../lib/types/car";
import { CarCollection } from "../../../lib/enums/car.enum";
import { useGlobals } from "../../hooks/useGlobals";
import { T } from "../../../lib/types/common";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { sweetErrorHandling } from "../../../lib/sweetAlert";

/** REDUX SLICE & SELECTOR **/
const processOrdersRetriver = createSelector(
  retriveProcessOrders,
  (processOrders) => ({ processOrders })
);

interface ProcessOrdersProps {
  setValue: (input: string) => void;
}

export default function ProcessOrders(props: ProcessOrdersProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const { processOrders } = useSelector(processOrdersRetriver);

  /** HANDLERS **/

  const finishOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      setValue("3");
      const orderId = e.target.value;
      const input: OrderUpdateInput = {
        orderId: orderId,
        orderStatus: OrderStatus.FINISH,
      };

      const confirmation = window.confirm("Have you recived your order?");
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
    <TabPanel value={"2"}>
      <Stack>
        {processOrders?.map((order: Order) => {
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
                  <p>delivery cost</p>
                  <p>${order.orderDelivery}</p>
                  <img
                    src={"/icons/pause.svg"}
                    style={{ marginLeft: "20px" }}
                  />
                  <p>Total</p>
                  <p>${order.orderTotal}</p>
                </Box>
                <p className={"data-compl"}>
                  {moment().format("YY-MM-DD HH:mm")}
                </p>
                <Button
                  value={order._id}
                  className={"verify-button"}
                  onClick={finishOrderHandler}
                >
                  Verify to Fulfill
                </Button>
              </Box>
            </Box>
          );
        })}

        {(!processOrders || processOrders.length === 0) && (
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
              No orders in process
            </Typography>
          </Box>
        )}
      </Stack>
    </TabPanel>
  );
}
