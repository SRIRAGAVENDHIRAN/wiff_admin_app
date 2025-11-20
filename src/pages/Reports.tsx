import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function Reports() {
  const { trips, guides, places, assignments } = useAppStore();

  const activeGuides = guides.filter((g) => g.status === "active").length;
  const busyGuides = guides.filter((g) => g.workingStatus === "busy").length;
  const totalBookings = guides.reduce((sum, g) => sum + g.totalBookings, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Quick statistics and insights</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{trips.length}</CardTitle>
            <CardDescription>Total Trips</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{places.length}</CardTitle>
            <CardDescription>Total Places</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{activeGuides}/{guides.length}</CardTitle>
            <CardDescription>Active Guides</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{assignments.length}</CardTitle>
            <CardDescription>Active Assignments</CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Guide Performance</CardTitle>
          <CardDescription>Overview of guide activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span>Total Bookings Completed</span>
              <span className="font-bold text-primary">{totalBookings}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Currently Working Guides</span>
              <span className="font-bold text-secondary">{busyGuides}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Available Guides</span>
              <span className="font-bold text-primary">{activeGuides - busyGuides}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
