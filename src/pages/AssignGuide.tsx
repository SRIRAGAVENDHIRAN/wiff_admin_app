import { useState } from "react";
import { UserCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AssignGuide() {
  const { guides, trips, subCategories, places, assignments, addAssignment, deleteAssignment, checkGuideAvailability } = useAppStore();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    touristName: "",
    tripId: "",
    subCategoryId: "",
    placeId: "",
    guideId: "",
    date: "",
    time: ""
  });

  const availableGuides = guides.filter((g) => g.status === "active" && g.workingStatus === "free");
  const availableSubCategories = subCategories.filter((s) => s.tripId === formData.tripId);
  const availablePlaces = places.filter((p) => p.tripId === formData.tripId && p.subCategoryId === formData.subCategoryId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.touristName.trim() || !formData.tripId || !formData.subCategoryId || !formData.placeId || !formData.guideId || !formData.date || !formData.time) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }

    if (!checkGuideAvailability(formData.guideId, formData.date, formData.time)) {
      toast({ 
        title: "Error", 
        description: "This guide is already assigned at this date and time", 
        variant: "destructive" 
      });
      return;
    }

    addAssignment(formData);
    toast({ title: "Success", description: "Guide assigned successfully" });
    setFormData({ touristName: "", tripId: "", subCategoryId: "", placeId: "", guideId: "", date: "", time: "" });
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to remove this assignment?")) {
      deleteAssignment(id);
      toast({ title: "Success", description: "Assignment removed successfully" });
    }
  };

  const getGuideName = (guideId: string) => guides.find((g) => g.id === guideId)?.name || "Unknown";
  const getTripName = (tripId: string) => trips.find((t) => t.id === tripId)?.name || "Unknown";
  const getPlaceName = (placeId: string) => places.find((p) => p.id === placeId)?.name || "Unknown";

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Assign Guide to Tourist</h1>
        <p className="text-muted-foreground">Match guides with tourists for seamless journeys</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Assignment</CardTitle>
          <CardDescription>Fill in the details to assign a guide</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tourist">Tourist Name *</Label>
                <Input
                  id="tourist"
                  value={formData.touristName}
                  onChange={(e) => setFormData({ ...formData, touristName: e.target.value })}
                  placeholder="Enter tourist name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="trip">Trip *</Label>
                <select
                  id="trip"
                  className="w-full p-2 border rounded-md"
                  value={formData.tripId}
                  onChange={(e) => setFormData({ ...formData, tripId: e.target.value, subCategoryId: "", placeId: "" })}
                  required
                >
                  <option value="">Select a trip</option>
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>{trip.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="subCategory">Sub-Category *</Label>
                <select
                  id="subCategory"
                  className="w-full p-2 border rounded-md"
                  value={formData.subCategoryId}
                  onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value, placeId: "" })}
                  disabled={!formData.tripId}
                  required
                >
                  <option value="">Select a category</option>
                  {availableSubCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="place">Place *</Label>
                <select
                  id="place"
                  className="w-full p-2 border rounded-md"
                  value={formData.placeId}
                  onChange={(e) => setFormData({ ...formData, placeId: e.target.value })}
                  disabled={!formData.subCategoryId}
                  required
                >
                  <option value="">Select a place</option>
                  {availablePlaces.map((place) => (
                    <option key={place.id} value={place.id}>{place.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="guide">Available Guide *</Label>
                <select
                  id="guide"
                  className="w-full p-2 border rounded-md"
                  value={formData.guideId}
                  onChange={(e) => setFormData({ ...formData, guideId: e.target.value })}
                  required
                >
                  <option value="">Select an available guide</option>
                  {availableGuides.map((guide) => (
                    <option key={guide.id} value={guide.id}>
                      {guide.name} - {guide.languages.join(", ")}
                    </option>
                  ))}
                </select>
                {availableGuides.length === 0 && (
                  <p className="text-sm text-destructive mt-1">No guides currently available</p>
                )}
              </div>
            </div>
            <Button type="submit" disabled={availableGuides.length === 0}>
              <UserCheck className="mr-2 h-4 w-4" /> Assign Guide
            </Button>
          </form>
        </CardContent>
      </Card>

      {assignments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Assignments</CardTitle>
            <CardDescription>Current guide-tourist pairings</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tourist</TableHead>
                  <TableHead>Guide</TableHead>
                  <TableHead>Trip</TableHead>
                  <TableHead>Place</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignments.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{assignment.touristName}</TableCell>
                    <TableCell>{getGuideName(assignment.guideId)}</TableCell>
                    <TableCell>{getTripName(assignment.tripId)}</TableCell>
                    <TableCell>{getPlaceName(assignment.placeId)}</TableCell>
                    <TableCell>{assignment.date} at {assignment.time}</TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(assignment.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
