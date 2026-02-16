import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Wand2,
  FileText,
  BookOpen,
  Settings,
  LogOut,
  Zap,
  Image as ImageIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/optimize", label: "Optimizer", icon: Wand2 },
  { path: "/character", label: "Character Studio", icon: ImageIcon },
  { path: "/prd", label: "PRD Generator", icon: FileText },
  { path: "/templates", label: "Templates", icon: BookOpen },
  { path: "/settings", label: "Settings", icon: Settings },
];

export default function AppSidebar() {
  const location = useLocation();
  const { signOut, user } = useAuth();

  const initials = user?.email
    ? user.email
      .split("@")[0]
      .split(/[._-]/)
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : "?";

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border/40 bg-background/95 backdrop-blur-sm">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
          <Zap className="h-4 w-4" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Prompt Forge
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "group relative flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition-colors duration-200",
                active
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110",
                  active && "text-primary"
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User & Sign Out */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-3 rounded-2xl bg-secondary/30 p-3 mb-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {user?.email}
            </p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-3 w-3" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
