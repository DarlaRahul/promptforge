import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="relative ml-64 flex-1">
        {/* Subtle gradient glow at top */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-glow opacity-50" />
        <div className="relative mx-auto max-w-5xl px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
