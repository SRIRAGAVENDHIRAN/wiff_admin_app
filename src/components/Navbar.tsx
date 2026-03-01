import { User, Menu, ChevronDown, ListChecks, GitBranch, BookOpen } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NavLink } from "@/components/NavLink";
import { useAppStore } from "@/lib/store";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import * as LucideIcons from "lucide-react";

export const Navbar = () => {
  const pages = useAppStore((state) => state.pages);
  const navigate = useNavigate();
  const enabledPages = pages
    .filter((p) => p.enabled && p.id !== "dashboard" && p.id !== "places")
    .sort((a, b) => a.order - b.order);

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName] || LucideIcons.Circle;
    return Icon;
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card shadow-sm">
      <div className="container flex h-16 items-center justify-between px-4">
        <NavLink to="/" className="flex items-center space-x-2">
          <span className="text-xl font-bold text-primary">Wiff Admin</span>
        </NavLink>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-1">
          {enabledPages.map((page) => {
            const Icon = getIcon(page.icon);
            return (
              <NavLink
                key={page.id}
                to={page.path}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50"
                activeClassName="text-primary bg-accent/80"
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  {page.name}
                </div>
              </NavLink>
            );
          })}

          {/* Bookings Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50">
                <ListChecks className="h-4 w-4" />
                Bookings
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => navigate("/bookings")} className="cursor-pointer">
                <BookOpen className="h-4 w-4 mr-2" />
                Total Bookings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/booking-dropdown")} className="cursor-pointer">
                <ListChecks className="h-4 w-4 mr-2" />
                Quick Booking (Dropdown)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/booking-stepper")} className="cursor-pointer">
                <GitBranch className="h-4 w-4 mr-2" />
                Guided Booking (Stepper)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <div className="flex flex-col gap-2 mt-8">
                {enabledPages.map((page) => {
                  const Icon = getIcon(page.icon);
                  return (
                    <NavLink
                      key={page.id}
                      to={page.path}
                      className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50"
                      activeClassName="text-primary bg-accent/80"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {page.name}
                      </div>
                    </NavLink>
                  );
                })}
                {/* Mobile Booking Links */}
                <div className="border-t border-border/40 pt-2 mt-2">
                  <p className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase">Bookings</p>
                  <NavLink to="/bookings" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50" activeClassName="text-primary bg-accent/80">
                    <div className="flex items-center gap-2"><BookOpen className="h-4 w-4" />Total Bookings</div>
                  </NavLink>
                  <NavLink to="/booking-dropdown" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50" activeClassName="text-primary bg-accent/80">
                    <div className="flex items-center gap-2"><ListChecks className="h-4 w-4" />Quick Booking</div>
                  </NavLink>
                  <NavLink to="/booking-stepper" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent/50" activeClassName="text-primary bg-accent/80">
                    <div className="flex items-center gap-2"><GitBranch className="h-4 w-4" />Guided Booking</div>
                  </NavLink>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Avatar className="border-2 border-primary/30">
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </nav>
  );
};