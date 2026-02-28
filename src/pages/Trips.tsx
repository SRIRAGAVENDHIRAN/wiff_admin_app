import { useState } from "react";
import { Plus, Edit, Trash2, ChevronRight, ChevronDown, MapPin, FolderOpen, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

type ModalType = "trip" | "subCategory" | "place" | null;

export default function Trips() {
  const { trips, subCategories, places, addTrip, updateTrip, deleteTrip, addSubCategory, updateSubCategory, deleteSubCategory, addPlace, updatePlace, deletePlace } = useAppStore();
  const { toast } = useToast();
  const [expandedTrips, setExpandedTrips] = useState<Set<string>>(new Set());
  const [expandedSubs, setExpandedSubs] = useState<Set<string>>(new Set());
  const [modalType, setModalType] = useState<ModalType>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contextTripId, setContextTripId] = useState<string>("");
  const [contextSubId, setContextSubId] = useState<string>("");

  // Form states
  const [tripForm, setTripForm] = useState({ name: "", description: "", bannerImage: "" });
  const [subForm, setSubForm] = useState({ name: "", parentId: "" });
  const [placeForm, setPlaceForm] = useState({ name: "", address: "", description: "", googleMapLink: "", images: "" });

  const toggleTrip = (id: string) => {
    setExpandedTrips(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSub = (id: string) => {
    setExpandedSubs(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Open modals
  const openAddTrip = () => { setModalType("trip"); setEditingId(null); setTripForm({ name: "", description: "", bannerImage: "" }); };
  const openEditTrip = (id: string) => {
    const t = trips.find(x => x.id === id);
    if (t) { setTripForm({ name: t.name, description: t.description || "", bannerImage: t.bannerImage || "" }); setEditingId(id); setModalType("trip"); }
  };
  const openAddSub = (tripId: string) => { setContextTripId(tripId); setModalType("subCategory"); setEditingId(null); setSubForm({ name: "", parentId: "" }); };
  const openEditSub = (id: string) => {
    const s = subCategories.find(x => x.id === id);
    if (s) { setSubForm({ name: s.name, parentId: s.parentId || "" }); setContextTripId(s.tripId); setEditingId(id); setModalType("subCategory"); }
  };
  const openAddPlace = (tripId: string, subId: string) => { setContextTripId(tripId); setContextSubId(subId); setModalType("place"); setEditingId(null); setPlaceForm({ name: "", address: "", description: "", googleMapLink: "", images: "" }); };
  const openEditPlace = (id: string) => {
    const p = places.find(x => x.id === id);
    if (p) { setPlaceForm({ name: p.name, address: p.address, description: p.description || "", googleMapLink: p.googleMapLink || "", images: p.images.join(", ") }); setContextTripId(p.tripId); setContextSubId(p.subCategoryId); setEditingId(id); setModalType("place"); }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === "trip") {
      if (!tripForm.name.trim()) { toast({ title: "Error", description: "Name required", variant: "destructive" }); return; }
      if (editingId) { updateTrip(editingId, tripForm); toast({ title: "Trip updated" }); }
      else { addTrip(tripForm); toast({ title: "Trip created" }); }
    } else if (modalType === "subCategory") {
      if (!subForm.name.trim()) { toast({ title: "Error", description: "Name required", variant: "destructive" }); return; }
      if (editingId) { updateSubCategory(editingId, subForm); toast({ title: "Category updated" }); }
      else { addSubCategory({ ...subForm, tripId: contextTripId, parentId: subForm.parentId || undefined }); toast({ title: "Category created" }); }
    } else if (modalType === "place") {
      if (!placeForm.name.trim() || !placeForm.address.trim()) { toast({ title: "Error", description: "Name & address required", variant: "destructive" }); return; }
      const data = { ...placeForm, tripId: contextTripId, subCategoryId: contextSubId, images: placeForm.images.split(",").map(s => s.trim()).filter(Boolean) };
      if (editingId) { updatePlace(editingId, data); toast({ title: "Place updated" }); }
      else { addPlace(data); toast({ title: "Place added" }); }
    }
    setModalType(null); setEditingId(null);
  };

  const tripSubCategories = (tripId: string) => subCategories.filter(s => s.tripId === tripId && !s.parentId);
  const subPlaces = (subId: string) => places.filter(p => p.subCategoryId === subId);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trips & Places</h1>
          <p className="text-muted-foreground">Manage your trips, categories, and places in a tree structure</p>
        </div>
        <Button onClick={openAddTrip}>
          <Plus className="mr-2 h-4 w-4" /> Add Trip
        </Button>
      </div>

      <div className="space-y-3">
        {trips.map(trip => {
          const isExpanded = expandedTrips.has(trip.id);
          const subs = tripSubCategories(trip.id);
          const totalPlaces = places.filter(p => p.tripId === trip.id).length;

          return (
            <Card key={trip.id} className="bg-card/40 backdrop-blur-md border-border/50 overflow-hidden">
              <Collapsible open={isExpanded} onOpenChange={() => toggleTrip(trip.id)}>
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-accent/20 transition-colors group">
                    {isExpanded ? <ChevronDown className="h-5 w-5 text-primary" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    <Plane className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <span className="font-semibold text-foreground text-lg">{trip.name}</span>
                      {trip.description && <p className="text-sm text-muted-foreground">{trip.description}</p>}
                    </div>
                    <span className="text-xs text-muted-foreground mr-2">{subs.length} categories · {totalPlaces} places</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openAddSub(trip.id)} title="Add Category">
                        <Plus className="h-4 w-4 text-primary" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditTrip(trip.id)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { if (confirm("Delete this trip and everything under it?")) { deleteTrip(trip.id); toast({ title: "Trip deleted" }); } }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="border-t border-border/30">
                    {subs.length === 0 ? (
                      <div className="pl-14 py-4 text-sm text-muted-foreground">
                        No categories yet.{" "}
                        <button className="text-primary hover:underline" onClick={() => openAddSub(trip.id)}>Add one</button>
                      </div>
                    ) : (
                      subs.map(sub => {
                        const subExpanded = expandedSubs.has(sub.id);
                        const subPlacesList = subPlaces(sub.id);

                        return (
                          <Collapsible key={sub.id} open={subExpanded} onOpenChange={() => toggleSub(sub.id)}>
                            <CollapsibleTrigger asChild>
                              <div className="flex items-center gap-3 pl-10 pr-4 py-3 cursor-pointer hover:bg-accent/10 transition-colors group border-t border-border/20">
                                {subExpanded ? <ChevronDown className="h-4 w-4 text-primary" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                <FolderOpen className="h-4 w-4 text-primary/70" />
                                <span className="font-medium text-foreground flex-1">{sub.name}</span>
                                <span className="text-xs text-muted-foreground mr-2">{subPlacesList.length} places</span>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openAddPlace(trip.id, sub.id)} title="Add Place">
                                    <Plus className="h-3.5 w-3.5 text-primary" />
                                  </Button>
                                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEditSub(sub.id)}>
                                    <Edit className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { if (confirm("Delete this category and its places?")) { deleteSubCategory(sub.id); toast({ title: "Category deleted" }); } }}>
                                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                  </Button>
                                </div>
                              </div>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              {subPlacesList.length === 0 ? (
                                <div className="pl-20 py-3 text-sm text-muted-foreground">
                                  No places yet.{" "}
                                  <button className="text-primary hover:underline" onClick={() => openAddPlace(trip.id, sub.id)}>Add a place</button>
                                </div>
                              ) : (
                                subPlacesList.map(place => (
                                  <div key={place.id} className="flex items-center gap-3 pl-20 pr-4 py-2.5 hover:bg-accent/5 transition-colors group border-t border-border/10">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <div className="flex-1">
                                      <span className="text-sm font-medium text-foreground">{place.name}</span>
                                      <p className="text-xs text-muted-foreground">{place.address}</p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEditPlace(place.id)}>
                                        <Edit className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { if (confirm("Delete this place?")) { deletePlace(place.id); toast({ title: "Place deleted" }); } }}>
                                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                      </Button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}

        {trips.length === 0 && (
          <Card className="text-center p-12 bg-card/40 backdrop-blur-md">
            <p className="text-muted-foreground mb-4">No trips created yet</p>
            <Button onClick={openAddTrip}><Plus className="mr-2 h-4 w-4" /> Create Your First Trip</Button>
          </Card>
        )}
      </div>

      {/* Trip Modal */}
      <Dialog open={modalType === "trip"} onOpenChange={(open) => !open && setModalType(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Trip" : "Create New Trip"}</DialogTitle>
            <DialogDescription>Add trip details</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div><Label>Trip Name *</Label><Input value={tripForm.name} onChange={e => setTripForm({ ...tripForm, name: e.target.value })} placeholder="e.g., Umrah 2024" /></div>
              <div><Label>Description</Label><Textarea value={tripForm.description} onChange={e => setTripForm({ ...tripForm, description: e.target.value })} placeholder="Brief description" /></div>
              <div><Label>Banner Image URL</Label><Input value={tripForm.bannerImage} onChange={e => setTripForm({ ...tripForm, bannerImage: e.target.value })} placeholder="https://..." /></div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* SubCategory Modal */}
      <Dialog open={modalType === "subCategory"} onOpenChange={(open) => !open && setModalType(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Category" : "Add Category"}</DialogTitle>
            <DialogDescription>Category under {trips.find(t => t.id === contextTripId)?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div><Label>Category Name *</Label><Input value={subForm.name} onChange={e => setSubForm({ ...subForm, name: e.target.value })} placeholder="e.g., Inside City" /></div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Place Modal */}
      <Dialog open={modalType === "place"} onOpenChange={(open) => !open && setModalType(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Place" : "Add Place"}</DialogTitle>
            <DialogDescription>Place under {subCategories.find(s => s.id === contextSubId)?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div><Label>Place Name *</Label><Input value={placeForm.name} onChange={e => setPlaceForm({ ...placeForm, name: e.target.value })} placeholder="e.g., Al-Masjid an-Nabawi" /></div>
              <div><Label>Address *</Label><Input value={placeForm.address} onChange={e => setPlaceForm({ ...placeForm, address: e.target.value })} placeholder="Full address" /></div>
              <div><Label>Description</Label><Textarea value={placeForm.description} onChange={e => setPlaceForm({ ...placeForm, description: e.target.value })} placeholder="Brief description" /></div>
              <div><Label>Google Map Link</Label><Input value={placeForm.googleMapLink} onChange={e => setPlaceForm({ ...placeForm, googleMapLink: e.target.value })} placeholder="https://maps.google.com/..." /></div>
              <div><Label>Images (comma-separated URLs)</Label><Textarea value={placeForm.images} onChange={e => setPlaceForm({ ...placeForm, images: e.target.value })} placeholder="https://img1.jpg, https://img2.jpg" /></div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setModalType(null)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}