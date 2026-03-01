import { Menu, User } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import islamicBanner from "@/assets/islamic-banner.jpg";

export const NavbarHeader = () => {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card">
      <div className="h-16 bg-primary">
        <div className="h-full flex items-center justify-between px-6">
          <SidebarTrigger className="text-primary-foreground hover:bg-primary-foreground/20" />
          <Avatar className="border-2 border-primary-foreground/50">
            <AvatarFallback className="bg-primary-foreground text-primary">
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};
