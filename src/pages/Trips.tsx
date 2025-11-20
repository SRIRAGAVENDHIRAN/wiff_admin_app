import { useState } from "react";
import { Plus, Edit, Trash2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { SubCategoryManager } from "@/components/SubCategoryManager";

export default function Trips() {
  const { trips, addTrip, updateTrip, deleteTrip } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<string | null>(null);
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "", bannerImage: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({ title: "Error", description: "Trip name is required", variant: "destructive" });
      return;
    }

    if (editingTrip) {
      updateTrip(editingTrip, formData);
      toast({ title: "Success", description: "Trip updated successfully" });
    } else {
      addTrip(formData);
      toast({ title: "Success", description: "Trip created successfully" });
    }

    setIsOpen(false);
    setEditingTrip(null);
    setFormData({ name: "", description: "", bannerImage: "" });
  };

  const handleEdit = (id: string) => {
    const trip = trips.find((t) => t.id === id);
    if (trip) {
      setFormData({ name: trip.name, description: trip.description || "", bannerImage: trip.bannerImage || "" });
      setEditingTrip(id);
      setIsOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure? This will delete all sub-categories and places under this trip.")) {
      deleteTrip(id);
      toast({ title: "Success", description: "Trip deleted successfully" });
    }
  };

  if (selectedTrip) {
    return <SubCategoryManager tripId={selectedTrip} onBack={() => setSelectedTrip(null)} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Trips Management</h1>
          <p className="text-muted-foreground">Create and manage pilgrimage trips</p>
        </div>
        <Button onClick={() => { setIsOpen(true); setEditingTrip(null); setFormData({ name: "", description: "", bannerImage: "" }); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Trip
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trips.map((trip) => (
          <Card key={trip.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
            <CardHeader>
              {trip.bannerImage && (
                <img src={trip.bannerImage} alt={trip.name} className="w-full h-32 object-cover rounded-lg mb-2" />
              )}
              <CardTitle className="flex items-center justify-between">
                {trip.name}
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); handleEdit(trip.id); }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); handleDelete(trip.id); }}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardTitle>
              {trip.description && <CardDescription>{trip.description}</CardDescription>}
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => setSelectedTrip(trip.id)}>
                Manage Sub-Categories <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {trips.length === 0 && (
        <Card className="text-center p-12">
          <p className="text-muted-foreground mb-4">No trips created yet</p>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Create Your First Trip
          </Button>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTrip ? "Edit Trip" : "Create New Trip"}</DialogTitle>
            <DialogDescription>Add trip details and click save when done</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Trip Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Umrah 2024"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the trip"
                />
              </div>
              <div>
                <Label htmlFor="banner">Banner Image URL</Label>
                <Input
                  id="banner"
                  value={formData.bannerImage}
                  onChange={(e) => setFormData({ ...formData, bannerImage: e.target.value })}
                  placeholder="https://..."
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
