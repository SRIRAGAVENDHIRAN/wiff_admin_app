import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, Calendar, Clock, Users, Plane, FolderOpen } from "lucide-react";
import type { GuideAssignment } from "@/lib/types";

export default function Bookings() {
  const { assignments, guides, trips, subCategories, places } = useAppStore();
  const [selected, setSelected] = useState<GuideAssignment | null>(null);

  const resolve = (a: GuideAssignment) => ({
    guide: guides.find((g) => g.id === a.guideId),
    trip: trips.find((t) => t.id === a.tripId),
    subCategory: subCategories.find((s) => s.id === a.subCategoryId),
    place: places.find((p) => p.id === a.placeId),
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Total Bookings</h1>
        <p className="text-muted-foreground mt-1">
          {assignments.length} booking{assignments.length !== 1 ? "s" : ""} recorded
        </p>
      </div>

      {assignments.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-16 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-lg font-medium text-foreground">No bookings yet</p>
            <p className="text-muted-foreground mt-1">
              Bookings will appear here once you assign guides to tourists.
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

      {/* Detail Dialog */}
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
