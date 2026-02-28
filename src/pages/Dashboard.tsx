import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/lib/store";
import { Plane, MapPin, Users, UserCheck, FolderOpen, ListChecks } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const { trips, subCategories, places, guides, assignments } = useAppStore();

  const stats = [
    { label: "Trips", value: trips.length, icon: Plane, color: "text-primary" },
    { label: "Categories", value: subCategories.length, icon: FolderOpen, color: "text-primary" },
    { label: "Places", value: places.length, icon: MapPin, color: "text-primary" },
    { label: "Guides", value: guides.length, icon: Users, color: "text-secondary" },
    { label: "Assignments", value: assignments.length, icon: UserCheck, color: "text-secondary" },
  ];

  const features = [
    { title: "Trips & Places", description: "Manage trips, categories and places in a tree structure", icon: Plane, path: "/trips", gradient: "from-primary to-primary/70" },
    { title: "Guides", description: "Track guide availability and details", icon: Users, path: "/guides", gradient: "from-primary to-primary/70" },
    { title: "Assign Guide", description: "Match guides with tourists for trips", icon: UserCheck, path: "/assign-guide", gradient: "from-primary to-primary/70" },
    { title: "Quick Booking", description: "Book a trip using dropdown selection", icon: ListChecks, path: "/booking-dropdown", gradient: "from-primary to-primary/70" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-foreground">Welcome to Wiff Admin</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Your Trusted Companion for Seamless Pilgrimage Journeys</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-5xl mx-auto">
        {stats.map(s => (
          <div key={s.label} className="bg-card/60 backdrop-blur-md border border-border/50 rounded-lg p-4 text-center">
            <s.icon className={`h-6 w-6 mx-auto mb-1 ${s.color}`} />
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tree Preview */}
      <Card className="max-w-4xl mx-auto bg-card/40 backdrop-blur-md border-border/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2"><Plane className="h-5 w-5 text-primary" /> Trips Overview</CardTitle>
          <CardDescription className="text-white/70">Your trip hierarchy at a glance</CardDescription>
        </CardHeader>
        <CardContent>
          {trips.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No trips yet. <button className="text-primary hover:underline" onClick={() => navigate("/trips")}>Create one</button></p>
          ) : (
            <div className="space-y-3">
              {trips.map(trip => {
                const subs = subCategories.filter(s => s.tripId === trip.id);
                const tripPlaces = places.filter(p => p.tripId === trip.id);
                return (
                  <div key={trip.id} className="border border-border/30 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Plane className="h-4 w-4 text-primary" />
                      <span className="font-semibold text-foreground">{trip.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">{subs.length} categories · {tripPlaces.length} places</span>
                    </div>
                    {subs.length > 0 && (
                      <div className="pl-6 space-y-1">
                        {subs.map(sub => (
                          <div key={sub.id} className="flex items-center gap-2 text-sm">
                            <FolderOpen className="h-3.5 w-3.5 text-primary/70" />
                            <span className="text-muted-foreground">{sub.name}</span>
                            <span className="text-xs text-muted-foreground/60">({places.filter(p => p.subCategoryId === sub.id).length} places)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <Button variant="outline" className="w-full mt-4 border-white/30 hover:bg-white/10 hover:text-white" onClick={() => navigate("/trips")}>
            Manage Trips & Places →
          </Button>
        </CardContent>
      </Card>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {features.map((feature, index) => (
          <Card
            key={feature.title}
            className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-2 hover:border-primary/50 animate-scale-in bg-card/20 backdrop-blur-md flex flex-col"
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => navigate(feature.path)}
          >
            <CardHeader className="flex-1">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-xl text-white">{feature.title}</CardTitle>
              <CardDescription className="text-base text-white/80">{feature.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full border-2 border-white/30 hover:bg-white/10 hover:text-white">Manage now →</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}