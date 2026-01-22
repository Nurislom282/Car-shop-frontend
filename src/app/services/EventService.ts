import axios from "axios";
import { serverApi } from "../../lib/config";
import { Event, EventQuery } from "../../lib/types/event";

class EventService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getEvents(input: EventQuery = {}): Promise<{events: Event[], total: number}> {
    try {
      const params: any = {};
      if (input.page) params.page = input.page;
      if (input.limit) params.limit = input.limit;
      if (input.upcoming !== undefined) params.upcoming = input.upcoming;

      const url = `${this.path}/event/all`;
      const result = await axios.get(url, { params, withCredentials: true });
      console.log("getEvents response:", result);

      // API returns data in result.data.data format
      const events = result.data.data || result.data.events || result.data;
      const total = result.data.total || events.length;

      return { events, total };
    } catch (err) {
      console.log("Error, getEvents:", err);
      throw err;
    }
  }

  public async getEvent(eventId: string): Promise<Event> {
    try {
      const url = `${this.path}/event/${eventId}`;
      const result = await axios.get(url);
      console.log("getEvent:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getEvent:", err);
      throw err;
    }
  }

  public async getUpcomingEvents(): Promise<Event[]> {
    try {
      const url = `${this.path}/event/all`;
      const params = { upcoming: true };
      console.log("Fetching upcoming events from:", url, "with params:", params);
      
      const result = await axios.get(url, { params, withCredentials: true });
      console.log("getUpcomingEvents response:", result);

      // API returns events in result.data.data format
      const events = result.data.data || result.data.events || result.data;
      
      if (Array.isArray(events)) {
        console.log("Found", events.length, "upcoming events");
        return events;
      }
      
      console.log("No valid events array found in response");
      return [];
    } catch (err: any) {
      console.error("Error fetching upcoming events:", err.message);
      console.error("API URL was:", `${this.path}/event/all`);
      if (err.response) {
        console.error("Response status:", err.response.status);
        console.error("Response data:", err.response.data);
      }
      return [];
    }
  }
}

export default EventService;