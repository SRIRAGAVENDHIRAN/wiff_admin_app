import { Menu, User } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import islamicBanner from "@/assets/islamic-banner.jpg";

export const NavbarHeader = () => {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div 
        className="h-32 bg-cover bg-center relative overflow-hidden"
        style={{ backgroundImage: `url(${islamicBanner})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-sidebar/80 to-transparent" />
        <div className="relative h-full flex items-center justify-between px-6">
          <SidebarTrigger className="text-white hover:bg-white/20" />
          <Avatar className="border-2 border-white/50">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};
