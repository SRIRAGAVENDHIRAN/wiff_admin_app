import { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import islamicBanner from "@/assets/islamic-banner.jpg";

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${islamicBanner})` }}
    >
      <div className="min-h-screen bg-background/60 backdrop-blur-sm">
        <Navbar />
        <main className="container mx-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
