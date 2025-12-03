import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Calendar, User, MapPin, Clock } from "lucide-react";

const ManualBookingDropdown = () => {
  const { trips, subCategories, places, guides, addAssignment } = useAppStore();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    tripId: "",
    subCategoryId: "",
    placeId: "",
    guideId: "",
    date: "",
    time: "",
    notes: "",
  });

  const filteredSubCategories = subCategories.filter(
    (sc) => sc.tripId === formData.tripId
  );

  const filteredPlaces = places.filter(
    (p) => p.subCategoryId === formData.subCategoryId
  );

  const availableGuides = guides.filter(
    (g) => g.status === "active" && g.assignedTrips.includes(formData.tripId)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerName || !formData.tripId || !formData.date || !formData.time) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    addAssignment({
      guideId: formData.guideId || "",
      touristName: formData.customerName,
      tripId: formData.tripId,
      subCategoryId: formData.subCategoryId,
      placeId: formData.placeId,
      date: formData.date,
      time: formData.time,
    });

    toast({
      title: "Booking Created",
      description: `Trip booked successfully for ${formData.customerName}`,
    });

    setFormData({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      tripId: "",
      subCategoryId: "",
      placeId: "",
      guideId: "",
      date: "",
      time: "",
      notes: "",
    });
  };

  const handleTripChange = (value: string) => {
    setFormData({
      ...formData,
      tripId: value,
      subCategoryId: "",
      placeId: "",
      guideId: "",
    });
  };

  const handleSubCategoryChange = (value: string) => {
    setFormData({
      ...formData,
      subCategoryId: value,
      placeId: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Manual Trip Booking</h1>
        <p className="text-muted-foreground mt-1">Dropdown Style - Book a trip for customers</p>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            New Booking
          </CardTitle>
          <CardDescription>Fill in the details to create a manual booking</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-4 w-4" />
                Customer Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
              </div>
            </div>

            {/* Trip Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Trip Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Select Trip *</Label>
                  <Select value={formData.tripId} onValueChange={handleTripChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a trip" />
                    </SelectTrigger>
                    <SelectContent>
                      {trips.map((trip) => (
                        <SelectItem key={trip.id} value={trip.id}>
                          {trip.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Sub-Category</Label>
                  <Select
                    value={formData.subCategoryId}
                    onValueChange={handleSubCategoryChange}
                    disabled={!formData.tripId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose sub-category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredSubCategories.map((sc) => (
                        <SelectItem key={sc.id} value={sc.id}>
                          {sc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Place</Label>
                  <Select
                    value={formData.placeId}
                    onValueChange={(value) => setFormData({ ...formData, placeId: value })}
                    disabled={!formData.subCategoryId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a place" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredPlaces.map((place) => (
                        <SelectItem key={place.id} value={place.id}>
                          {place.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Schedule & Guide */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Schedule & Guide
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Assign Guide</Label>
                  <Select
                    value={formData.guideId}
                    onValueChange={(value) => setFormData({ ...formData, guideId: value })}
                    disabled={!formData.tripId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a guide" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGuides.length > 0 ? (
                        availableGuides.map((guide) => (
                          <SelectItem key={guide.id} value={guide.id}>
                            {guide.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No guides available for this trip
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Input
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any special requirements or notes..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormData({
                  customerName: "",
                  customerPhone: "",
                  customerEmail: "",
                  tripId: "",
                  subCategoryId: "",
                  placeId: "",
                  guideId: "",
                  date: "",
                  time: "",
                  notes: "",
                })}
              >
                Clear Form
              </Button>
              <Button type="submit">Create Booking</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManualBookingDropdown;
