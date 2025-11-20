import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Notifications() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">Stay updated with system events</p>
      </div>

      <Card className="text-center p-12">
        <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <CardTitle className="mb-2">No New Notifications</CardTitle>
        <CardDescription>You're all caught up! New guide updates and bookings will appear here.</CardDescription>
      </Card>
    </div>
  );
}
