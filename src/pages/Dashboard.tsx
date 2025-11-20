import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, MapPin, Users, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const features = [
  {
    title: "Trips Management",
    description: "Create and manage pilgrimage trips with dynamic categories",
    icon: Plane,
    path: "/trips",
    gradient: "from-primary to-primary/70"
  },
  {
    title: "Places Management",
    description: "Organize places across trips and sub-categories",
    icon: MapPin,
    path: "/places",
    gradient: "from-secondary to-secondary/70"
  },
  {
    title: "Guides Management",
    description: "Track guide availability and manage their profiles",
    icon: Users,
    path: "/guides",
    gradient: "from-primary/80 to-accent"
  },
  {
    title: "Assign Guides",
    description: "Match guides with tourists for seamless journeys",
    icon: UserCheck,
    path: "/assign-guide",
    gradient: "from-secondary/80 to-primary/60"
  }
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-foreground">
          Welcome to Wiff Admin
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Your Trusted Companion for Seamless Pilgrimage Journeys
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        {features.map((feature, index) => (
          <Card
            key={feature.title}
            className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-2 hover:border-primary/50 animate-scale-in"
            style={{ animationDelay: `${index * 100}ms` }}
            onClick={() => navigate(feature.path)}
          >
            <CardHeader>
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-xl">{feature.title}</CardTitle>
              <CardDescription className="text-base">
                {feature.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-primary font-medium hover:underline">
                Manage now →
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
        <div className="bg-card border rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Active Trips</p>
        </div>
        <div className="bg-card border rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Total Places</p>
        </div>
        <div className="bg-card border rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-secondary">0</p>
          <p className="text-sm text-muted-foreground">Guides Available</p>
        </div>
        <div className="bg-card border rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-secondary">0</p>
          <p className="text-sm text-muted-foreground">Assignments</p>
        </div>
      </div>
    </div>
  );
}
