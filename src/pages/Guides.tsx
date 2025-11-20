import { useState } from "react";
import { Plus, Edit, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

export default function Guides() {
  const { guides, addGuide, updateGuide, deleteGuide } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "male" as "male" | "female",
    languages: "",
    experience: "",
    photo: "",
    status: "active" as "active" | "inactive",
    workingStatus: "free" as "free" | "busy"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.age || !formData.languages.trim()) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    const guideData = {
      ...formData,
      age: parseInt(formData.age),
      languages: formData.languages.split(",").map((l) => l.trim()),
      totalBookings: 0,
      upcomingBookings: 0,
      assignedTrips: []
    };

    if (editingId) {
      updateGuide(editingId, guideData);
      toast({ title: "Success", description: "Guide updated successfully" });
    } else {
      addGuide(guideData);
      toast({ title: "Success", description: "Guide added successfully" });
    }

    setIsOpen(false);
    setEditingId(null);
    setFormData({ name: "", age: "", gender: "male", languages: "", experience: "", photo: "", status: "active", workingStatus: "free" });
  };

  const handleEdit = (id: string) => {
    const guide = guides.find((g) => g.id === id);
    if (guide) {
      setFormData({
        name: guide.name,
        age: guide.age.toString(),
        gender: guide.gender,
        languages: guide.languages.join(", "),
        experience: guide.experience,
        photo: guide.photo || "",
        status: guide.status,
        workingStatus: guide.workingStatus
      });
      setEditingId(id);
      setIsOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this guide?")) {
      deleteGuide(id);
      toast({ title: "Success", description: "Guide deleted successfully" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Guides Management</h1>
          <p className="text-muted-foreground">Track guide availability and manage profiles</p>
        </div>
        <Button onClick={() => { setIsOpen(true); setEditingId(null); setFormData({ name: "", age: "", gender: "male", languages: "", experience: "", photo: "", status: "active", workingStatus: "free" }); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Guide
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {guides.map((guide) => (
          <Card key={guide.id} className="hover:shadow-lg transition-shadow group">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  {guide.photo ? (
                    <img src={guide.photo} alt={guide.name} className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <div>
                    <CardTitle className="text-lg">{guide.name}</CardTitle>
                    <CardDescription>{guide.age} years • {guide.gender}</CardDescription>
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" onClick={() => handleEdit(guide.id)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(guide.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2 flex-wrap">
                <Badge variant={guide.status === "active" ? "default" : "secondary"}>
                  {guide.status}
                </Badge>
                <Badge variant={guide.workingStatus === "free" ? "outline" : "destructive"}>
                  {guide.workingStatus}
                </Badge>
              </div>
              <div className="text-sm space-y-1">
                <p><strong>Languages:</strong> {guide.languages.join(", ")}</p>
                <p><strong>Experience:</strong> {guide.experience}</p>
                <p><strong>Total Bookings:</strong> {guide.totalBookings}</p>
                <p><strong>Upcoming:</strong> {guide.upcomingBookings}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {guides.length === 0 && (
        <Card className="text-center p-12">
          <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">No guides registered yet</p>
          <Button onClick={() => setIsOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add First Guide
          </Button>
        </Card>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Guide" : "Add New Guide"}</DialogTitle>
            <DialogDescription>Fill in the guide details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <select
                    id="gender"
                    className="w-full p-2 border rounded-md"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as "male" | "female" })}
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <select
                    id="status"
                    className="w-full p-2 border rounded-md"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as "active" | "inactive" })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <Label htmlFor="languages">Languages (comma-separated) *</Label>
                <Input
                  id="languages"
                  value={formData.languages}
                  onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                  placeholder="English, Arabic, Urdu"
                  required
                />
              </div>
              <div>
                <Label htmlFor="experience">Experience *</Label>
                <Textarea
                  id="experience"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  placeholder="Years of experience and expertise"
                  required
                />
              </div>
              <div>
                <Label htmlFor="photo">Photo URL</Label>
                <Input
                  id="photo"
                  value={formData.photo}
                  onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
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
