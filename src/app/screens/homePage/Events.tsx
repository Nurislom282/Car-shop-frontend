import { Box, Stack, CircularProgress, Container } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Autoplay, Navigation, Pagination } from "swiper";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { retriveEvents } from "./selector";
import { setEvents } from "./slice";
import EventService from "../../services/EventService";
import { plans } from "../../../lib/data/plans";
import { serverApi } from "../../../lib/config";
import moment from "moment";
import { Event, EventPlan } from "../../../lib/types/event";

SwiperCore.use([Autoplay, Navigation, Pagination]);

export default function Events() {
  const dispatch = useDispatch<Dispatch<any>>();
  const events = useSelector(retriveEvents);
  const [loading, setLoading] = useState(false);

  const renderEvents = () => {
    const dataToRender = (events && events.length > 0 ? events : plans) as any[];
    return dataToRender.map((value: any, number: number) => {
      // Handle both Event (from backend) and EventPlan (fallback) types
      let imageUrl: string;
      let displayDate: string;
      let title: string;
      let author: string;
      let description: string;
      let location: string;
      
      // Check if this is a backend Event or fallback EventPlan
      if ((value as Event).eventTitle) {
        // Backend Event format
        const backendEvent = value as Event;
        
        // Handle eventImage array - use first image
        if (backendEvent.eventImage && backendEvent.eventImage.length > 0) {
          imageUrl = backendEvent.eventImage[0].startsWith('http') 
            ? backendEvent.eventImage[0]
            : `${serverApi}/${backendEvent.eventImage[0]}`;
        } else {
          imageUrl = '';
        }
        
        displayDate = backendEvent.eventDate 
          ? moment(backendEvent.eventDate).fromNow()
          : 'Recently';
        
        title = backendEvent.eventTitle;
        author = backendEvent.eventType || 'Event Organizer';
        description = backendEvent.eventDesc || '';
        location = backendEvent.eventLocation;
      } else {
        // Fallback EventPlan format
        const plan = value as EventPlan;
        imageUrl = plan.img || '';
        displayDate = plan.date || 'Recently';
        title = plan.title;
        author = plan.author || 'Event Organizer';
        description = plan.desc || '';
        location = plan.location;
      }
        
      return (
        <SwiperSlide key={number} className={"events-info-frame"}>
          <div className={"events-img"}>
            <img 
              src={imageUrl} 
              className={"events-img"} 
              alt={title} 
              loading="lazy"
              onError={(e) => {
                console.error("Failed to load image:", imageUrl);
                (e.target as HTMLImageElement).src = '/img/noimage-list.svg';
              }}
            />
          </div>
          <Box className={"events-desc"}>
            <Box className={"events-bott"}>
              <Box className={"bott-left"}>
                <div className={"event-title-speaker"}>
                  <strong>{title}</strong>
                  <div className={"event-organizator"}>
                    <img src={"/icons/user-badge.svg"} alt="Author" />
                    <p className={"spec-text-author"}>
                      {author}
                    </p>
                  </div>
                </div>

                <p className={"text-desc"}> {description} </p>

                <div className={"bott-info"}>
                  <div className={"bott-info-main"}>
                    <img src={"/icons/calendar.svg"} alt="Calendar" />
                    <span>{displayDate}</span>
                  </div>
                  <div className={"bott-info-main"}>
                    <img src={"/icons/location.svg"} alt="Location" />
                    <span>{location}</span>
                  </div>
                </div>
              </Box>
            </Box>
          </Box>
        </SwiperSlide>
      );
    });
  };

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const eventsData = await new EventService().getUpcomingEvents();
        console.log("Fetched events data:", eventsData);
        if (eventsData && eventsData.length > 0) {
          dispatch(setEvents(eventsData));
          console.log("Successfully loaded", eventsData.length, "events from backend");
        } else {
          console.log("No events found in backend response, using fallback data");
          dispatch(setEvents([]));
        }
      } catch (err) {
        console.error("Failed to fetch events from backend:", err);
        console.log("Using fallback event data from plans");
        dispatch(setEvents([]));
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [dispatch]);

  return (
    <div className={"events-frame"}>
      <Container>
        <Stack className={"events-main"}>
          <Box className={"events-text"}>
            <span className={"category-title"}>CAR SHOWS & EVENTS</span>
          </Box>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 200 }}>
              <CircularProgress />
            </Box>
          ) : (
          <Swiper
            className={"events-info swiper-wrapper"}
            slidesPerView={3}
            spaceBetween={20}
            navigation={{
              nextEl: ".swiper-button-next",
              prevEl: ".swiper-button-prev",
            }}
            pagination={{
              el: ".swiper-pagination",
              clickable: true,
            }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            breakpoints={{
              320: {
                slidesPerView: 1,
                spaceBetween: 10
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 15
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 20
              }
            }}
          >
            {renderEvents()}
          </Swiper>
          )}
          <Box className={"prev-next-frame"}>
            <img
              className={"swiper-button-prev"}
              src={"/icons/arrow-right.svg"}
              style={{ transform: "rotate(180deg)" }}
              alt="Previous"
            />
            <div className={"dot-frame-pagination swiper-pagination"}></div>
            <img
              className={"swiper-button-next"}
              src={"/icons/arrow-right.svg"}
              alt="Next"
            />
          </Box>
        </Stack>
      </Container>
    </div>
  );
}
