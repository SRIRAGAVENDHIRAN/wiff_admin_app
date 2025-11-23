import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/lib/store";
import * as LucideIcons from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const pages = useAppStore((state) => state.pages);
  
  const features = pages
    .filter((p) => p.enabled && p.id !== "dashboard" && p.description)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6)
    .map((page) => {
      const Icon = (LucideIcons as any)[page.icon] || LucideIcons.Circle;
      return {
        title: page.name,
        description: page.description || "",
        icon: Icon,
        path: page.path,
        gradient: "from-primary to-primary/70"
      };
    });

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
            className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-2 hover:border-primary/50 animate-scale-in bg-card/60 backdrop-blur-md"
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
        <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Active Trips</p>
        </div>
        <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Total Places</p>
        </div>
        <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-secondary">0</p>
          <p className="text-sm text-muted-foreground">Guides Available</p>
        </div>
        <div className="bg-card/60 backdrop-blur-md border border-border/50 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-secondary">0</p>
          <p className="text-sm text-muted-foreground">Assignments</p>
        </div>
      </div>
    </div>
  );
}
