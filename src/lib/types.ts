export interface Trip {
  id: string;
  name: string;
  description?: string;
  bannerImage?: string;
  createdAt: Date;
}

export interface SubCategory {
  id: string;
  tripId: string;
  name: string;
  parentId?: string; // For nested sub-categories
  createdAt: Date;
}

export interface Place {
  id: string;
  tripId: string;
  subCategoryId: string;
  name: string;
  address: string;
  description?: string;
  images: string[];
  googleMapLink?: string;
  createdAt: Date;
}

export interface Guide {
  id: string;
  name: string;
  age: number;
  gender: "male" | "female";
  languages: string[];
  experience: string;
  photo?: string;
  status: "active" | "inactive";
  workingStatus: "free" | "busy";
  totalBookings: number;
  upcomingBookings: number;
  assignedTrips: string[];
  createdAt: Date;
}

export interface GuideAssignment {
  id: string;
  guideId: string;
  touristName: string;
  tripId: string;
  subCategoryId: string;
  placeId: string;
  date: string;
  time: string;
  createdAt: Date;
}
