import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { MapPin, User, Calendar, Clock, Users, Plane, FolderOpen } from "lucide-react";
import {
  getAllBookings,
  getBookingById,
  updateBooking,
  type ApiBooking,
  type UpdateApiBookingPayload,
} from "@/api/booking";
import type { GuideAssignment } from "@/lib/types";

type BookingFormState = {
  bookingId: number;
  userId: string;
  firstName: string;
  lastName: string;
  contactNumber: string;
  whatsAppNumber: string;
  bookingDate: string;
  bookingTime: string;
  meetUpLocation: string;
  transport: string;
  comments: string;
  tripId: string;
  personCount: string;
  bookingStatus: string;
  tripName: string;
};

const emptyBookingForm = (): BookingFormState => ({
  bookingId: 0,
  userId: "",
  firstName: "",
  lastName: "",
  contactNumber: "",
  whatsAppNumber: "",
  bookingDate: "",
  bookingTime: "",
  meetUpLocation: "",
  transport: "",
  comments: "",
  tripId: "",
  personCount: "",
  bookingStatus: "",
  tripName: "",
});

const formatDateInput = (value?: string | null) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
};

const formatTimeInput = (value?: string | null) => {
  if (!value) return "";
  return value.slice(0, 5);
};

const toBookingForm = (booking: ApiBooking): BookingFormState => ({
  bookingId: Number(booking.bookingId ?? 0),
  userId: booking.userId != null ? String(booking.userId) : "",
  firstName: String(booking.firstName ?? ""),
  lastName: String(booking.lastName ?? ""),
  contactNumber: String(booking.contactNumber ?? ""),
  whatsAppNumber: String(booking.whatsAppNumber ?? ""),
  bookingDate: formatDateInput(String(booking.bookingDate ?? "")),
  bookingTime: formatTimeInput(String(booking.bookingTime ?? "")),
  meetUpLocation: String(booking.meetUpLocation ?? ""),
  transport: String(booking.transport ?? ""),
  comments: String(booking.comments ?? ""),
  tripId: booking.tripId != null ? String(booking.tripId) : "",
  personCount: booking.personCount != null ? String(booking.personCount) : "",
  bookingStatus: booking.bookingStatus != null ? String(booking.bookingStatus) : "",
  tripName: String(booking.tripName ?? ""),
});

const parseNullableNumber = (value: string): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isNaN(parsed) ? NaN : parsed;
};

export default function Bookings() {
  const { assignments, guides, trips, subCategories, places } = useAppStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selected, setSelected] = useState<GuideAssignment | null>(null);
  const [selectedApiBookingId, setSelectedApiBookingId] = useState<number | null>(null);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "cancelled" | "paid">("all");
  const [bookingForm, setBookingForm] = useState<BookingFormState>(emptyBookingForm);

  const { data: allApiBookings = [], isLoading: apiLoading } = useQuery({
    queryKey: ["bookings-all"],
    queryFn: getAllBookings,
  });

  const { data: selectedApiBooking, isLoading: selectedBookingLoading } = useQuery({
    queryKey: ["booking-detail", selectedApiBookingId],
    queryFn: () => getBookingById(selectedApiBookingId!),
    enabled: selectedApiBookingId !== null,
  });

  useEffect(() => {
    if (selectedApiBooking) {
      setBookingForm(toBookingForm(selectedApiBooking));
    }
  }, [selectedApiBooking]);

  const updateBookingMutation = useMutation({
    mutationFn: (payload: UpdateApiBookingPayload) => updateBooking(payload),
    onSuccess: async () => {
      toast({ title: "Booking updated", description: "Changes were saved to the database." });
      await queryClient.invalidateQueries({ queryKey: ["bookings-all"] });
      if (selectedApiBookingId !== null) {
        await queryClient.invalidateQueries({ queryKey: ["booking-detail", selectedApiBookingId] });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to update booking",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredApiBookings = useMemo(() => {
    const parseDate = (value?: string | null): Date | null => {
      if (!value) return null;
      const d = new Date(value);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    return (allApiBookings ?? []).filter((b: ApiBooking) => {
      const bookingDate = parseDate(b.bookingDate as string | null | undefined);

      if (from && bookingDate && bookingDate < from) return false;
      if (to && bookingDate && bookingDate > to) return false;

      if (statusFilter !== "all") {
        const status = b.bookingStatus ?? undefined;
        if (statusFilter === "active" && status !== 1) return false;
        if (statusFilter === "cancelled" && status !== 0) return false;
        if (statusFilter === "paid" && status !== 2) return false;
      }

      return true;
    });
  }, [allApiBookings, fromDate, toDate, statusFilter]);

  const resolve = (a: GuideAssignment) => ({
    guide: guides.find((g) => g.id === a.guideId),
    trip: trips.find((t) => t.id === a.tripId),
    subCategory: subCategories.find((s) => s.id === a.subCategoryId),
    place: places.find((p) => p.id === a.placeId),
  });

  const handleApiBookingDialogChange = (open: boolean) => {
    if (!open) {
      setSelectedApiBookingId(null);
      setBookingForm(emptyBookingForm());
    }
  };

  const handleSaveBooking = () => {
    if (!bookingForm.bookingId) {
      toast({ title: "Booking not loaded", variant: "destructive" });
      return;
    }

    const userId = Number(bookingForm.userId.trim());
    if (Number.isNaN(userId)) {
      toast({ title: "Invalid user id", description: "User id must be a number.", variant: "destructive" });
      return;
    }

    if (!bookingForm.firstName.trim() || !bookingForm.lastName.trim()) {
      toast({ title: "Name is required", description: "First name and last name are required.", variant: "destructive" });
      return;
    }

    if (!bookingForm.contactNumber.trim() || !bookingForm.whatsAppNumber.trim()) {
      toast({ title: "Contact details are required", description: "Contact number and WhatsApp number are required.", variant: "destructive" });
      return;
    }

    if (!bookingForm.bookingDate.trim() || !bookingForm.bookingTime.trim()) {
      toast({ title: "Schedule is required", description: "Booking date and time are required.", variant: "destructive" });
      return;
    }

    if (!bookingForm.meetUpLocation.trim() || !bookingForm.transport.trim()) {
      toast({ title: "Logistics are required", description: "Meet-up location and transport are required.", variant: "destructive" });
      return;
    }

    const tripId = parseNullableNumber(bookingForm.tripId);
    if (Number.isNaN(tripId)) {
      toast({ title: "Invalid trip id", description: "Trip id must be numeric.", variant: "destructive" });
      return;
    }

    const personCount = parseNullableNumber(bookingForm.personCount);
    if (Number.isNaN(personCount)) {
      toast({ title: "Invalid person count", description: "Person count must be numeric.", variant: "destructive" });
      return;
    }

    const bookingStatus = parseNullableNumber(bookingForm.bookingStatus);
    if (Number.isNaN(bookingStatus)) {
      toast({ title: "Invalid booking status", description: "Booking status must be numeric.", variant: "destructive" });
      return;
    }

    updateBookingMutation.mutate({
      bookingId: bookingForm.bookingId,
      userId,
      firstName: bookingForm.firstName.trim(),
      lastName: bookingForm.lastName.trim(),
      contactNumber: bookingForm.contactNumber.trim(),
      whatsAppNumber: bookingForm.whatsAppNumber.trim(),
      bookingDate: bookingForm.bookingDate,
      bookingTime: `${bookingForm.bookingTime}:00`,
      meetUpLocation: bookingForm.meetUpLocation.trim(),
      transport: bookingForm.transport.trim(),
      comments: bookingForm.comments.trim() || null,
      tripId,
      personCount,
      bookingStatus,
    });
  };

  const isSaving = updateBookingMutation.isPending;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Total Bookings</h1>
        <p className="text-muted-foreground mt-1">
          {apiLoading ? (
            "Loading from API..."
          ) : (
            <>
              <strong>{allApiBookings.length}</strong> booking
              {allApiBookings.length !== 1 ? "s" : ""} from Wiff API
              {assignments.length > 0 && (
                <> · {assignments.length} local assignment{assignments.length !== 1 ? "s" : ""}</>
              )}
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col">
          <label className="text-xs font-medium text-muted-foreground mb-1">From date</label>
          <input
            type="date"
            className="border border-border rounded-md bg-background px-2 py-1 text-sm"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-medium text-muted-foreground mb-1">To date</label>
          <input
            type="date"
            className="border border-border rounded-md bg-background px-2 py-1 text-sm"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-medium text-muted-foreground mb-1">Status</label>
          <select
            className="border border-border rounded-md bg-background px-2 py-1 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        {fromDate || toDate || statusFilter !== "all" ? (
          <p className="text-xs text-muted-foreground">
            Showing <strong>{filteredApiBookings.length}</strong> booking
            {filteredApiBookings.length !== 1 ? "s" : ""} after filters
          </p>
        ) : null}
      </div>

      {filteredApiBookings.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Bookings from Wiff API</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredApiBookings.map((b, i) => (
              <Card
                key={b.bookingId ?? i}
                className="bg-card border-border cursor-pointer hover:border-primary/50 hover:shadow-md transition-all duration-200"
                onClick={() => setSelectedApiBookingId(Number(b.bookingId))}
              >
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-foreground">
                        {[b.firstName, b.lastName].filter(Boolean).join(" ") || "—"}
                      </span>
                    </div>
                    <Badge variant="secondary">#{b.bookingId ?? "—"}</Badge>
                  </div>
                  {b.bookingDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{String(b.bookingDate)}</span>
                    </div>
                  )}
                  {b.meetUpLocation && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{b.meetUpLocation}</span>
                    </div>
                  )}
                  {b.tripName && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Plane className="h-3.5 w-3.5" />
                      <span>{b.tripName}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <h2 className="text-lg font-semibold text-foreground">Local Assignments</h2>
      {assignments.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-16 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-lg font-medium text-foreground">No local assignments yet</p>
            <p className="text-muted-foreground mt-1">
              Assignments will appear here once you assign guides to tourists.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map((a) => {
            const r = resolve(a);
            return (
              <Card
                key={a.id}
                className="bg-card border-border cursor-pointer hover:border-primary/50 hover:shadow-md transition-all duration-200"
                onClick={() => setSelected(a)}
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-foreground">{a.touristName}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {a.date}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary/70" />
                    <span>{r.place?.name ?? "Unknown place"}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={selectedApiBookingId !== null} onOpenChange={handleApiBookingDialogChange}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              Review all booking fields and save any edits back to the database.
            </DialogDescription>
          </DialogHeader>

          {selectedBookingLoading ? (
            <div className="py-8 text-sm text-muted-foreground">Loading booking details...</div>
          ) : (
            <div className="space-y-6 pt-2">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Booking ID">
                  <Input value={bookingForm.bookingId ? String(bookingForm.bookingId) : ""} disabled />
                </FormField>
                <FormField label="User ID">
                  <Input
                    value={bookingForm.userId}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, userId: e.target.value }))}
                  />
                </FormField>
                <FormField label="First Name">
                  <Input
                    value={bookingForm.firstName}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, firstName: e.target.value }))}
                  />
                </FormField>
                <FormField label="Last Name">
                  <Input
                    value={bookingForm.lastName}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, lastName: e.target.value }))}
                  />
                </FormField>
                <FormField label="Contact Number">
                  <Input
                    value={bookingForm.contactNumber}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, contactNumber: e.target.value }))}
                  />
                </FormField>
                <FormField label="WhatsApp Number">
                  <Input
                    value={bookingForm.whatsAppNumber}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, whatsAppNumber: e.target.value }))}
                  />
                </FormField>
                <FormField label="Booking Date">
                  <Input
                    type="date"
                    value={bookingForm.bookingDate}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, bookingDate: e.target.value }))}
                  />
                </FormField>
                <FormField label="Booking Time">
                  <Input
                    type="time"
                    value={bookingForm.bookingTime}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, bookingTime: e.target.value }))}
                  />
                </FormField>
                <FormField label="Meet-up Location">
                  <Input
                    value={bookingForm.meetUpLocation}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, meetUpLocation: e.target.value }))}
                  />
                </FormField>
                <FormField label="Transport">
                  <Input
                    value={bookingForm.transport}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, transport: e.target.value }))}
                  />
                </FormField>
                <FormField label="Trip ID">
                  <Input
                    value={bookingForm.tripId}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, tripId: e.target.value }))}
                  />
                </FormField>
                <FormField label="Trip Name">
                  <Input value={bookingForm.tripName} disabled />
                </FormField>
                <FormField label="Person Count">
                  <Input
                    value={bookingForm.personCount}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, personCount: e.target.value }))}
                  />
                </FormField>
                <FormField label="Booking Status">
                  <Input
                    value={bookingForm.bookingStatus}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, bookingStatus: e.target.value }))}
                  />
                </FormField>
              </div>

              <FormField label="Comments">
                <Textarea
                  value={bookingForm.comments}
                  onChange={(e) => setBookingForm((prev) => ({ ...prev, comments: e.target.value }))}
                  rows={4}
                />
              </FormField>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleApiBookingDialogChange(false)}
              disabled={isSaving}
            >
              Close
            </Button>
            <Button type="button" onClick={handleSaveBooking} disabled={selectedBookingLoading || isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (() => {
          const r = resolve(selected);
          return (
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-foreground">Booking Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <DetailRow icon={User} label="Tourist" value={selected.touristName} />
                <DetailRow icon={Users} label="Guide" value={r.guide?.name ?? "—"} />
                <DetailRow icon={Plane} label="Trip" value={r.trip?.name ?? "—"} />
                <DetailRow icon={FolderOpen} label="Category" value={r.subCategory?.name ?? "—"} />
                <DetailRow icon={MapPin} label="Place" value={r.place?.name ?? "—"} />
                {r.place?.address && (
                  <DetailRow icon={MapPin} label="Address" value={r.place.address} />
                )}
                <DetailRow icon={Calendar} label="Date" value={selected.date} />
                <DetailRow icon={Clock} label="Time" value={selected.time} />
              </div>
            </DialogContent>
          );
        })()}
      </Dialog>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 mt-0.5 text-primary" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}
