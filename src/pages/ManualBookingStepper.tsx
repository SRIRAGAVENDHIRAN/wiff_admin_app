import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Calendar, User, MapPin, Clock, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, title: "Customer Info", icon: User },
  { id: 2, title: "Select Trip", icon: MapPin },
  { id: 3, title: "Schedule", icon: Clock },
  { id: 4, title: "Confirm", icon: Check },
];

const ManualBookingStepper = () => {
  const { trips, subCategories, places, guides, addAssignment } = useAppStore();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);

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

  const selectedTrip = trips.find((t) => t.id === formData.tripId);
  const selectedSubCategory = subCategories.find((sc) => sc.id === formData.subCategoryId);
  const selectedPlace = places.find((p) => p.id === formData.placeId);
  const selectedGuide = guides.find((g) => g.id === formData.guideId);

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!formData.customerName;
      case 2:
        return !!formData.tripId;
      case 3:
        return !!formData.date && !!formData.time;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      toast({
        title: "Missing Information",
        description: "Please fill in the required fields before proceeding.",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = () => {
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
    setCurrentStep(1);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">Customer Information</h2>
              <p className="text-muted-foreground">Enter the customer's details</p>
            </div>
            <div className="max-w-md mx-auto space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name *</Label>
                <Input
                  id="customerName"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="Enter customer name"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  placeholder="Enter phone number"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerEmail">Email Address</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  placeholder="Enter email address"
                  className="h-12"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">Select Trip</h2>
              <p className="text-muted-foreground">Choose the trip details</p>
            </div>
            
            {/* Trip Selection */}
            <div className="space-y-3">
              <Label className="text-lg">Choose Trip *</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trips.map((trip) => (
                  <Card
                    key={trip.id}
                    className={cn(
                      "cursor-pointer transition-all hover:scale-105",
                      formData.tripId === trip.id
                        ? "ring-2 ring-primary bg-primary/10"
                        : "hover:bg-muted/50"
                    )}
                    onClick={() => setFormData({ ...formData, tripId: trip.id, subCategoryId: "", placeId: "", guideId: "" })}
                  >
                    <CardContent className="p-4 text-center">
                      <MapPin className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-semibold">{trip.name}</h3>
                      {trip.description && (
                        <p className="text-sm text-muted-foreground mt-1">{trip.description}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sub-Category Selection */}
            {formData.tripId && filteredSubCategories.length > 0 && (
              <div className="space-y-3">
                <Label className="text-lg">Choose Sub-Category</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {filteredSubCategories.map((sc) => (
                    <Card
                      key={sc.id}
                      className={cn(
                        "cursor-pointer transition-all hover:scale-105",
                        formData.subCategoryId === sc.id
                          ? "ring-2 ring-primary bg-primary/10"
                          : "hover:bg-muted/50"
                      )}
                      onClick={() => setFormData({ ...formData, subCategoryId: sc.id, placeId: "" })}
                    >
                      <CardContent className="p-3 text-center">
                        <h4 className="font-medium text-sm">{sc.name}</h4>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Place Selection */}
            {formData.subCategoryId && filteredPlaces.length > 0 && (
              <div className="space-y-3">
                <Label className="text-lg">Choose Place</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {filteredPlaces.map((place) => (
                    <Card
                      key={place.id}
                      className={cn(
                        "cursor-pointer transition-all hover:scale-105",
                        formData.placeId === place.id
                          ? "ring-2 ring-primary bg-primary/10"
                          : "hover:bg-muted/50"
                      )}
                      onClick={() => setFormData({ ...formData, placeId: place.id })}
                    >
                      <CardContent className="p-3 text-center">
                        <h4 className="font-medium text-sm">{place.name}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{place.address}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">Schedule & Guide</h2>
              <p className="text-muted-foreground">Set the date, time, and assign a guide</p>
            </div>
            <div className="max-w-md mx-auto space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time *</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="h-12"
                  />
                </div>
              </div>

              {/* Guide Selection */}
              <div className="space-y-3">
                <Label className="text-lg">Assign Guide (Optional)</Label>
                {availableGuides.length > 0 ? (
                  <div className="space-y-2">
                    {availableGuides.map((guide) => (
                      <Card
                        key={guide.id}
                        className={cn(
                          "cursor-pointer transition-all",
                          formData.guideId === guide.id
                            ? "ring-2 ring-primary bg-primary/10"
                            : "hover:bg-muted/50"
                        )}
                        onClick={() => setFormData({ ...formData, guideId: guide.id })}
                      >
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">{guide.name}</h4>
                            <p className="text-sm text-muted-foreground">{guide.email}</p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    No guides available for the selected trip
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any special requirements..."
                  className="h-12"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">Confirm Booking</h2>
              <p className="text-muted-foreground">Review the booking details</p>
            </div>
            <div className="max-w-lg mx-auto">
              <Card className="bg-muted/30">
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Customer</p>
                      <p className="font-medium">{formData.customerName}</p>
                      {formData.customerPhone && (
                        <p className="text-sm text-muted-foreground">{formData.customerPhone}</p>
                      )}
                      {formData.customerEmail && (
                        <p className="text-sm text-muted-foreground">{formData.customerEmail}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Trip</p>
                      <p className="font-medium">{selectedTrip?.name || "Not selected"}</p>
                      {selectedSubCategory && (
                        <p className="text-sm text-muted-foreground">{selectedSubCategory.name}</p>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Place</p>
                      <p className="font-medium">{selectedPlace?.name || "Not selected"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Guide</p>
                      <p className="font-medium">{selectedGuide?.name || "Not assigned"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="font-medium">{formData.date || "Not set"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-medium">{formData.time || "Not set"}</p>
                    </div>
                  </div>
                  {formData.notes && (
                    <div>
                      <p className="text-sm text-muted-foreground">Notes</p>
                      <p className="font-medium">{formData.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Manual Trip Booking</h1>
        <p className="text-muted-foreground mt-1">Stepper Style - Book a trip step by step</p>
      </div>

      {/* Stepper Progress */}
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                currentStep >= step.id
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-muted-foreground/30 text-muted-foreground"
              )}
            >
              {currentStep > step.id ? (
                <Check className="h-5 w-5" />
              ) : (
                <step.icon className="h-5 w-5" />
              )}
            </div>
            <span
              className={cn(
                "ml-2 text-sm font-medium hidden sm:inline",
                currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {step.title}
            </span>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "w-12 sm:w-24 h-0.5 mx-2 sm:mx-4",
                  currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                )}
              />
            )}
          </div>
        ))}
      </div>

      <Card className="bg-card/80 backdrop-blur-sm border-border/50">
        <CardContent className="p-6 min-h-[400px]">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStep === 1}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>
        {currentStep < 4 ? (
          <Button onClick={handleNext} className="gap-2">
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="gap-2">
            <Check className="h-4 w-4" />
            Confirm Booking
          </Button>
        )}
      </div>
    </div>
  );
};

export default ManualBookingStepper;
