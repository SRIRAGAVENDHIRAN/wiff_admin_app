import { useState } from "react";
import { Plus, Edit, Trash2, User, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

const countryCodes = [
  { code: "+966", country: "Saudi Arabia" },
  { code: "+971", country: "UAE" },
  { code: "+974", country: "Qatar" },
  { code: "+965", country: "Kuwait" },
  { code: "+968", country: "Oman" },
  { code: "+973", country: "Bahrain" },
  { code: "+20", country: "Egypt" },
  { code: "+962", country: "Jordan" },
  { code: "+92", country: "Pakistan" },
  { code: "+91", country: "India" },
  { code: "+880", country: "Bangladesh" },
  { code: "+1", country: "USA/Canada" },
  { code: "+44", country: "UK" },
];

export default function Guides() {
  const { guides, addGuide, updateGuide, deleteGuide } = useAppStore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phoneCode: "+966",
    phone: "",
    whatsapp: "",
    email: "",
    status: "active" as "active" | "inactive",
    workingStatus: "free" as "free" | "busy"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim()) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    const guideData = {
      ...formData,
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
    setFormData({ name: "", phoneCode: "+966", phone: "", whatsapp: "", email: "", status: "active", workingStatus: "free" });
  };

  const handleEdit = (id: string) => {
    const guide = guides.find((g) => g.id === id);
    if (guide) {
      setFormData({
        name: guide.name,
        phoneCode: guide.phoneCode,
        phone: guide.phone,
        whatsapp: guide.whatsapp,
        email: guide.email,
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
        <Button onClick={() => { setIsOpen(true); setEditingId(null); setFormData({ name: "", phoneCode: "+966", phone: "", whatsapp: "", email: "", status: "active", workingStatus: "free" }); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Guide
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {guides.map((guide) => (
          <Card key={guide.id} className="hover:shadow-lg transition-shadow group">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{guide.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {guide.phoneCode} {guide.phone}
                    </CardDescription>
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
                <p className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  <strong>WhatsApp:</strong> {guide.whatsapp}
                </p>
                <p className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  <strong>Email:</strong> {guide.email}
                </p>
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
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Guide name"
                  required
                />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="phoneCode">Country Code *</Label>
                  <Select value={formData.phoneCode} onValueChange={(value) => setFormData({ ...formData, phoneCode: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {countryCodes.map((item) => (
                        <SelectItem key={item.code} value={item.code}>
                          {item.code} ({item.country})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="501234567"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="whatsapp">WhatsApp Number *</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="Include country code (e.g., +966501234567)"
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="guide@example.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as "active" | "inactive" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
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
