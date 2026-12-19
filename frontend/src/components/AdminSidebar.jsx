import React from "react";
import {
  Home,
  Users,
  MapPin,
  Tag,
  Calendar,
  Briefcase,
  Package,
  Bookmark,
  Star,
  BarChart2,
  Bell,
  User,
  Settings,
  LogOut,
} from "lucide-react";

const MAIN_ITEMS = [
  { label: "Dashboard", path: "/admin", icon: Home },
  { label: "Users", path: "/admin/users", icon: Users },
  { label: "Destinations", path: "/admin/destinations", icon: MapPin },
  { label: "Categories", path: "/admin/categories", icon: Tag },
  { label: "Events", path: "/admin/events", icon: Calendar },
  { label: "Service Providers", path: "/admin/service-providers", icon: Briefcase },
  { label: "Tour Packages", path: "/admin/tour-packages", icon: Package },
  { label: "Bookings", path: "/admin/bookings", icon: Bookmark },
  { label: "Reviews", path: "/admin/reviews", icon: Star },
  { label: "Reports", path: "/admin/reports", icon: BarChart2 },
];

const SECONDARY_ITEMS = [
  { label: "Notifications", path: "/admin/notifications", icon: Bell, badge: 3 },
  { label: "My Profile", path: "/admin/profile", icon: User },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

const AdminSidebar = ({
  activeMenu = "Users",
  onSelectMenu,
  mobileOpen = false,
  onNavigate,
}) => {
  const handleNav = (e, item) => {
    if (onNavigate || onSelectMenu) {
      e.preventDefault();
      if (onNavigate) onNavigate(item.label);
      if (!onNavigate && onSelectMenu) onSelectMenu(item.label);
      window.history.pushState({}, "", item.path);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("wollo-admin-session");
    window.location.replace("/login");
  };

  return (
    <aside
      className={`${
        mobileOpen ? "flex" : "hidden lg:flex"
      } fixed inset-y-0 left-0 z-30 w-48 shrink-0 flex-col justify-between bg-[#071526] text-slate-300 lg:sticky lg:top-0 lg:h-screen`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 px-3 flex items-center gap-2.5 border-b border-slate-800/80">
          <svg viewBox="0 0 56 48" aria-hidden="true" className="h-8 w-9 shrink-0">
            <circle cx="39" cy="9" r="7" fill="#34d399" />
            <path d="M2 42 20 14l9 14 8-11 17 25H2Z" fill="#ffffff" />
            <path d="m11 42 15-17 14 17H11Z" fill="#0f766e" />
            <path d="M5 45h46" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="min-w-0 leading-tight">
            <p className="text-[13px] font-extrabold text-white">South Wollo</p>
            <p className="mt-0.5 text-[9px] text-slate-400">Tourism Management System</p>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="px-2.5 py-3 space-y-0.5">
          {MAIN_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.label;
            return (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleNav(e, item)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#0D9488] text-white"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Secondary Navigation */}
        <div className="px-2.5 py-3 border-t border-slate-800/80 space-y-0.5">
          {SECONDARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.label;
            return (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleNav(e, item)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#0D9488] text-white"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </div>

      {/* Logout & System Footer */}
      <div className="p-3 border-t border-slate-800/80">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 w-full text-left text-[13px] font-medium text-rose-400 hover:text-rose-300 hover:bg-slate-800/50 rounded-lg"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>

        <div className="mt-3 px-3 text-[11px] text-slate-400 leading-snug">
          <p className="font-semibold text-slate-200">South Wollo</p>
          <p>Tourism Management System</p>
          <p className="text-slate-500 mt-0.5">v2.4.1</p>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;