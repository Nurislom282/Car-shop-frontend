export interface Event {
  _id: string;
  eventTitle: string;
  eventDesc: string;
  eventDate: Date | string;
  eventType?: string;
  eventImage: string[];
  eventLocation: string;
  eventViews?: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  eventStatus?: string;
}

export interface EventPlan {
  title: string;
  desc: string;
  author: string;
  date: string;
  location: string;
  img: string;
}

export interface EventQuery {
  page?: number;
  limit?: number;
  upcoming?: boolean;
}