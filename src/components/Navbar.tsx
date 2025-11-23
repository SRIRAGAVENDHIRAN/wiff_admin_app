import { User, Menu } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NavLink } from "@/components/NavLink";
import { useAppStore } from "@/lib/store";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import * as LucideIcons from "lucide-react";

export const Navbar = () => {
  const pages = useAppStore((state) => state.pages);
  const enabledPages = pages
    .filter((p) => p.enabled && p.id !== "dashboard")
    .sort((a, b) => a.order - b.order);

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName] || LucideIcons.Circle;
    return Icon;
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-card/30 backdrop-blur-xl supports-[backdrop-filter]:bg-card/30">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo */}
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
        </div>

        {/* Right section */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu */}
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
              </div>
            </SheetContent>
          </Sheet>

          {/* Avatar */}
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
