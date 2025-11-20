import { useState } from "react";
import { Plus, Edit, Trash2, MapPin as MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Places() {
  const { places, trips, subCategories, addPlace, updatePlace, deletePlace } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    tripId: "",
    subCategoryId: "",
    address: "",
    description: "",
    googleMapLink: "",
    images: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.tripId || !formData.subCategoryId || !formData.address.trim()) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    const placeData = {
      ...formData,
      images: formData.images.split(",").map((img) => img.trim()).filter(Boolean)
    };

    if (editingId) {
      updatePlace(editingId, placeData);
      toast({ title: "Success", description: "Place updated successfully" });
    } else {
      addPlace(placeData);
      toast({ title: "Success", description: "Place created successfully" });
    }

    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", tripId: "", subCategoryId: "", address: "", description: "", googleMapLink: "", images: "" });
  };

  const handleEdit = (id: string) => {
    const place = places.find((p) => p.id === id);
    if (place) {
      setFormData({
        name: place.name,
        tripId: place.tripId,
        subCategoryId: place.subCategoryId,
        address: place.address,
        description: place.description || "",
        googleMapLink: place.googleMapLink || "",
        images: place.images.join(", ")
      });
      setEditingId(id);
      setIsOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this place?")) {
      deletePlace(id);
      toast({ title: "Success", description: "Place deleted successfully" });
    }
  };

  const getTripName = (tripId: string) => trips.find((t) => t.id === tripId)?.name || "Unknown";
  const getSubCategoryName = (subCategoryId: string) => subCategories.find((s) => s.id === subCategoryId)?.name || "Unknown";
  const availableSubCategories = subCategories.filter((s) => s.tripId === formData.tripId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Places Management</h1>
          <p className="text-muted-foreground">Organize places across trips and categories</p>
        </div>
        <Button onClick={() => { setIsOpen(true); setEditingId(null); setFormData({ name: "", tripId: "", subCategoryId: "", address: "", description: "", googleMapLink: "", images: "" }); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Place
        </Button>
      </div>

      {places.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>All Places</CardTitle>
            <CardDescription>View and manage all registered places</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Trip</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {places.map((place) => (
                  <TableRow key={place.id}>
                    <TableCell className="font-medium">{place.name}</TableCell>
                    <TableCell>{getTripName(place.tripId)}</TableCell>
                    <TableCell>{getSubCategoryName(place.subCategoryId)}</TableCell>
                    <TableCell className="max-w-xs truncate">{place.address}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(place.id)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(place.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center p-12">
          <MapPinIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">No places registered yet</p>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add First Place
          </Button>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Place" : "Add New Place"}</DialogTitle>
            <DialogDescription>Fill in the place details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="trip">Trip *</Label>
                <select
                  id="trip"
                  className="w-full p-2 border rounded-md"
                  value={formData.tripId}
                  onChange={(e) => setFormData({ ...formData, tripId: e.target.value, subCategoryId: "" })}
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
                  onChange={(e) => setFormData({ ...formData, subCategoryId: e.target.value })}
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
                <Label htmlFor="name">Place Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Al-Masjid an-Nabawi"
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full address"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description"
                />
              </div>
              <div>
                <Label htmlFor="mapLink">Google Map Link</Label>
                <Input
                  id="mapLink"
                  value={formData.googleMapLink}
                  onChange={(e) => setFormData({ ...formData, googleMapLink: e.target.value })}
                  placeholder="https://maps.google.com/..."
                />
              </div>
              <div>
                <Label htmlFor="images">Images (comma-separated URLs)</Label>
                <Textarea
                  id="images"
                  value={formData.images}
                  onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                  placeholder="https://image1.jpg, https://image2.jpg"
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
