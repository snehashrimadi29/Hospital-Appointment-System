import { Link, useLocation } from "react-router-dom";
import { Building2, Calendar, ClipboardList, Home, LogIn, LogOut, User, Shield, Stethoscope } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const Header = () => {
  const location = useLocation();
  const { user, isAdmin, signOut } = useAuth();

  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/hospitals", label: "Hospitals", icon: Building2 },
    { to: "/doctors", label: "Doctors", icon: Stethoscope },
    { to: "/book", label: "Book", icon: Calendar },
  ];

  if (user) {
    navItems.push({ to: "/appointments", label: "Appointments", icon: ClipboardList });
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-primary">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent font-display text-lg font-bold text-accent-foreground">
            H
          </div>
          <div className="hidden sm:block">
            <p className="font-display text-lg font-bold leading-tight text-primary-foreground">Gov Hospital</p>
            <p className="text-xs text-primary-foreground/70">Appointment Portal</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}

          {user && isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                location.pathname === "/admin"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              }`}
            >
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <div className="ml-2 flex items-center gap-1">
              <Link
                to="/profile"
                className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <User className="h-4 w-4" />
                <span className="hidden md:inline">Profile</span>
              </Link>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-2 flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden md:inline">Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
