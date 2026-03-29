import { wiffFetch } from "@/lib/api";

/** Booking from Wiff API booking endpoints */
export interface ApiBooking {
  bookingId?: number;
  userId?: number;
  firstName?: string | null;
  lastName?: string | null;
  contactNumber?: string | null;
  whatsAppNumber?: string | null;
  bookingDate?: string;
  bookingTime?: string | null;
  meetUpLocation?: string | null;
  transport?: string | null;
  comments?: string | null;
  tripId?: number;
  personCount?: number | null;
  tripName?: string | null;
  bookingStatus?: number | null;
  [key: string]: unknown;
}

export interface UpdateApiBookingPayload {
  bookingId: number;
  userId: number;
  firstName: string;
  lastName: string;
  contactNumber: string;
  whatsAppNumber: string;
  bookingDate: string;
  bookingTime: string;
  meetUpLocation: string;
  transport: string;
  comments: string | null;
  tripId: number | null;
  personCount: number | null;
  bookingStatus: number | null;
}

/**
 * Fetch all bookings from Wiff API.
 * GET /api/Booking
 */
export async function getBookings(): Promise<ApiBooking[]> {
  const data = await wiffFetch<ApiBooking[] | null>("/api/Booking", {
    method: "GET",
  });
  return Array.isArray(data) ? data : [];
}

/**
 * Fetch all bookings across all users from Wiff API.
 * GET /api/admin/bookings
 */
export async function getAllBookings(): Promise<ApiBooking[]> {
  const data = await wiffFetch<ApiBooking[] | null>("/api/admin/bookings", {
    method: "GET",
  });
  return Array.isArray(data) ? data : [];
}

export async function getBookingById(bookingId: number): Promise<ApiBooking> {
  return wiffFetch<ApiBooking>(`/api/admin/bookings/${bookingId}`, {
    method: "GET",
  });
}

export async function updateBooking(payload: UpdateApiBookingPayload): Promise<{ message?: string }> {
  return wiffFetch<{ message?: string }>(`/api/admin/bookings/${payload.bookingId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Get total bookings count across all users.
 * GET /api/admin/totalBookings
 */
export async function getTotalBookings(): Promise<number> {
  const data = await wiffFetch<number>("/api/admin/totalBookings", {
    method: "GET",
  });
  return typeof data === "number" ? data : 0;
}
