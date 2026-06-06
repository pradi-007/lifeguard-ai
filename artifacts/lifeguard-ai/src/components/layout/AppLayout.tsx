import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetMyProfile } from "@workspace/api-client-react";
import { useClerk } from "@clerk/react";
import { Shield, Home, Clock, Users, MapPin, Activity, Settings, ShieldAlert, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: profile } = useGetMyProfile();
  const { signOut } = useClerk();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/sos", label: "SOS Trigger", icon: ShieldAlert, danger: true },
    { href: "/analyze", label: "AI Analyzer", icon: Activity },
    { href: "/services", label: "Nearby Services", icon: MapPin },
    { href: "/contacts", label: "Contacts", icon: Users },
    { href: "/history", label: "History", icon: Clock },
    { href: "/profile", label: "Profile", icon: Settings },
  ];

  if (profile?.isAdmin) {
    links.push({ href: "/admin", label: "Admin", icon: Shield });
  }

  const NavLinks = () => (
    <div className="flex flex-col gap-2 h-full">
      {links.map((link) => {
        const Icon = link.icon;
        const active = location === link.href;
        return (
          <Link key={link.href} href={link.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${active ? (link.danger ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary') : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
            <Icon size={20} />
            <span className="font-medium">{link.label}</span>
          </Link>
        );
      })}
      <button onClick={() => signOut({ redirectUrl: "/" })} className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors hover:bg-muted text-muted-foreground hover:text-foreground mt-auto mb-4">
        <LogOut size={20} />
        <span className="font-medium">Sign Out</span>
      </button>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/50 p-4 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-2 px-2 py-4 mb-6">
          <Shield className="text-primary" size={28} />
          <span className="text-xl font-bold tracking-tight">LifeGuard AI</span>
        </div>
        <NavLinks />
      </aside>

      {/* Mobile Topbar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-border bg-background/80 backdrop-blur-xl z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Shield className="text-primary" size={24} />
          <span className="text-lg font-bold tracking-tight">LifeGuard AI</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon"><Menu size={24} /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-4 border-r border-border bg-card flex flex-col">
            <VisuallyHidden>
              <SheetTitle>Navigation Menu</SheetTitle>
            </VisuallyHidden>
            <div className="flex items-center gap-2 px-2 py-4 mb-6 shrink-0">
              <Shield className="text-primary" size={28} />
              <span className="text-xl font-bold tracking-tight">LifeGuard AI</span>
            </div>
            <NavLinks />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 overflow-y-auto pt-16 md:pt-0 w-full h-[100dvh]">
        <div className="max-w-5xl mx-auto p-4 md:p-8 pb-20">
          {children}
        </div>
      </main>
    </div>
  );
}
