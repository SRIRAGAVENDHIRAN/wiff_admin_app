import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Trip, SubCategory, Place, Guide, GuideAssignment } from "./types";

export interface AppPage {
  id: string;
  name: string;
  path: string;
  icon: string;
  enabled: boolean;
  order: number;
  type: "core" | "custom";
  description?: string;
}

interface AppState {
  trips: Trip[];
  subCategories: SubCategory[];
  places: Place[];
  guides: Guide[];
  assignments: GuideAssignment[];
  pages: AppPage[];
  
  // Trip actions
  addTrip: (trip: Omit<Trip, "id" | "createdAt">) => void;
  updateTrip: (id: string, trip: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  
  // SubCategory actions
  addSubCategory: (subCategory: Omit<SubCategory, "id" | "createdAt">) => void;
  updateSubCategory: (id: string, subCategory: Partial<SubCategory>) => void;
  deleteSubCategory: (id: string) => void;
  
  // Place actions
  addPlace: (place: Omit<Place, "id" | "createdAt">) => void;
  updatePlace: (id: string, place: Partial<Place>) => void;
  deletePlace: (id: string) => void;
  
  // Guide actions
  addGuide: (guide: Omit<Guide, "id" | "createdAt">) => void;
  updateGuide: (id: string, guide: Partial<Guide>) => void;
  deleteGuide: (id: string) => void;
  
  // Assignment actions
  addAssignment: (assignment: Omit<GuideAssignment, "id" | "createdAt">) => void;
  deleteAssignment: (id: string) => void;
  checkGuideAvailability: (guideId: string, date: string, time: string) => boolean;
  
  // Page management actions
  updatePage: (id: string, updates: Partial<AppPage>) => void;
  reorderPages: (pages: AppPage[]) => void;
  addPage: (page: Omit<AppPage, "id" | "order">) => void;
  deletePage: (id: string) => void;
}

const defaultPages: AppPage[] = [
  { id: "dashboard", name: "Dashboard", path: "/", icon: "Home", enabled: true, order: 0, type: "core" },
  { id: "trips", name: "Trips", path: "/trips", icon: "Plane", enabled: true, order: 1, type: "core", description: "Manage pilgrimage trips" },
  { id: "places", name: "Places", path: "/places", icon: "MapPin", enabled: true, order: 2, type: "core", description: "Organize places" },
  { id: "guides", name: "Guides", path: "/guides", icon: "Users", enabled: true, order: 3, type: "core", description: "Track guide availability" },
  { id: "assign-guide", name: "Assign Guide", path: "/assign-guide", icon: "UserCheck", enabled: true, order: 4, type: "core", description: "Match guides with tourists" },
  { id: "page-manager", name: "Page Manager", path: "/page-manager", icon: "Settings2", enabled: true, order: 5, type: "core", description: "Manage app pages" },
];

const defaultTrips: Trip[] = [
  { id: "trip-1", name: "Umrah", description: "Complete Umrah pilgrimage package", createdAt: new Date() },
  { id: "trip-2", name: "Mecca", description: "Explore the holy city of Mecca", createdAt: new Date() },
  { id: "trip-3", name: "Madinah", description: "Visit the Prophet's city", createdAt: new Date() },
];

const defaultSubCategories: SubCategory[] = [
  { id: "sub-1", tripId: "trip-3", name: "Inside City", createdAt: new Date() },
  { id: "sub-2", tripId: "trip-3", name: "Outside City", createdAt: new Date() },
];

const defaultPlaces: Place[] = [
  {
    id: "place-1",
    tripId: "trip-3",
    subCategoryId: "sub-1",
    name: "Al-Masjid an-Nabawi",
    address: "Madinah, Saudi Arabia",
    description: "The Prophet's Mosque, one of the largest mosques in the world",
    images: [],
    googleMapLink: "https://maps.google.com",
    createdAt: new Date()
  },
  {
    id: "place-2",
    tripId: "trip-3",
    subCategoryId: "sub-1",
    name: "Quba Mosque",
    address: "Quba, Madinah, Saudi Arabia",
    description: "The first mosque built in Islam",
    images: [],
    googleMapLink: "https://maps.google.com",
    createdAt: new Date()
  },
  {
    id: "place-3",
    tripId: "trip-3",
    subCategoryId: "sub-2",
    name: "Mount Uhud",
    address: "Outside Madinah, Saudi Arabia",
    description: "Historic mountain site of the Battle of Uhud",
    images: [],
    googleMapLink: "https://maps.google.com",
    createdAt: new Date()
  },
  {
    id: "place-4",
    tripId: "trip-3",
    subCategoryId: "sub-2",
    name: "Qiblatain Mosque",
    address: "Northwest of Madinah, Saudi Arabia",
    description: "Mosque where the Qibla direction was changed",
    images: [],
    googleMapLink: "https://maps.google.com",
    createdAt: new Date()
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      trips: defaultTrips,
      subCategories: defaultSubCategories,
      places: defaultPlaces,
      guides: [],
      assignments: [],
      pages: defaultPages,
  
  // Trip actions
  addTrip: (trip) => set((state) => ({
    trips: [...state.trips, { ...trip, id: crypto.randomUUID(), createdAt: new Date() }]
  })),
  
  updateTrip: (id, trip) => set((state) => ({
    trips: state.trips.map((t) => t.id === id ? { ...t, ...trip } : t)
  })),
  
  deleteTrip: (id) => set((state) => ({
    trips: state.trips.filter((t) => t.id !== id),
    subCategories: state.subCategories.filter((s) => s.tripId !== id),
    places: state.places.filter((p) => p.tripId !== id)
  })),
  
  // SubCategory actions
  addSubCategory: (subCategory) => set((state) => ({
    subCategories: [...state.subCategories, { ...subCategory, id: crypto.randomUUID(), createdAt: new Date() }]
  })),
  
  updateSubCategory: (id, subCategory) => set((state) => ({
    subCategories: state.subCategories.map((s) => s.id === id ? { ...s, ...subCategory } : s)
  })),
  
  deleteSubCategory: (id) => set((state) => ({
    subCategories: state.subCategories.filter((s) => s.id !== id),
    places: state.places.filter((p) => p.subCategoryId !== id)
  })),
  
  // Place actions
  addPlace: (place) => set((state) => ({
    places: [...state.places, { ...place, id: crypto.randomUUID(), createdAt: new Date() }]
  })),
  
  updatePlace: (id, place) => set((state) => ({
    places: state.places.map((p) => p.id === id ? { ...p, ...place } : p)
  })),
  
  deletePlace: (id) => set((state) => ({
    places: state.places.filter((p) => p.id !== id)
  })),
  
  // Guide actions
  addGuide: (guide) => set((state) => ({
    guides: [...state.guides, { 
      ...guide, 
      id: crypto.randomUUID(), 
      createdAt: new Date(),
      totalBookings: 0,
      upcomingBookings: 0,
      assignedTrips: []
    }]
  })),
  
  updateGuide: (id, guide) => set((state) => ({
    guides: state.guides.map((g) => g.id === id ? { ...g, ...guide } : g)
  })),
  
  deleteGuide: (id) => set((state) => ({
    guides: state.guides.filter((g) => g.id !== id),
    assignments: state.assignments.filter((a) => a.guideId !== id)
  })),
  
  // Assignment actions
  addAssignment: (assignment) => set((state) => {
    const guide = state.guides.find((g) => g.id === assignment.guideId);
    if (!guide) return state;
    
    return {
      assignments: [...state.assignments, { ...assignment, id: crypto.randomUUID(), createdAt: new Date() }],
      guides: state.guides.map((g) => 
        g.id === assignment.guideId 
          ? { 
              ...g, 
              workingStatus: "busy" as const,
              totalBookings: g.totalBookings + 1,
              upcomingBookings: g.upcomingBookings + 1,
              assignedTrips: [...new Set([...g.assignedTrips, assignment.tripId])]
            } 
          : g
      )
    };
  }),
  
  deleteAssignment: (id) => set((state) => {
    const assignment = state.assignments.find((a) => a.id === id);
    if (!assignment) return state;
    
    return {
      assignments: state.assignments.filter((a) => a.id !== id),
      guides: state.guides.map((g) => 
        g.id === assignment.guideId 
          ? { 
              ...g, 
              upcomingBookings: Math.max(0, g.upcomingBookings - 1),
              workingStatus: g.upcomingBookings <= 1 ? "free" as const : "busy" as const
            } 
          : g
      )
    };
  }),
  
  checkGuideAvailability: (guideId, date, time) => {
    const state = get();
    return !state.assignments.some(
      (a) => a.guideId === guideId && a.date === date && a.time === time
    );
  },
  
  // Page management actions
  updatePage: (id, updates) => set((state) => ({
    pages: state.pages.map((p) => p.id === id ? { ...p, ...updates } : p)
  })),
  
  reorderPages: (pages) => set({ pages }),
  
  addPage: (page) => set((state) => ({
    pages: [...state.pages, { 
      ...page, 
      id: crypto.randomUUID(), 
      order: state.pages.length 
    }]
  })),
  
  deletePage: (id) => set((state) => ({
    pages: state.pages.filter((p) => p.id !== id)
  }))
    }),
    {
      name: "wiff-storage",
    }
  )
);
