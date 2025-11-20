import { create } from "zustand";
import { Trip, SubCategory, Place, Guide, GuideAssignment } from "./types";

interface AppState {
  trips: Trip[];
  subCategories: SubCategory[];
  places: Place[];
  guides: Guide[];
  assignments: GuideAssignment[];
  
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
}

export const useAppStore = create<AppState>((set, get) => ({
  trips: [],
  subCategories: [],
  places: [],
  guides: [],
  assignments: [],
  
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
  }
}));
