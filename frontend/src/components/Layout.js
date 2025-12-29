import React from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, List, PlusCircle } from "lucide-react";

const Layout = () => {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/features", label: "Features", icon: List },
    { path: "/add-feature", label: "Add Feature", icon: PlusCircle },
  ];

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-gradient-to-b from-[#1e3a8a] to-[#1e40af] text-white fixed h-full shadow-xl">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-2" style={{fontFamily: 'Manrope'}}>Feature Funeral</h1>
          <p className="text-blue-200 text-sm">Decision Intelligence Layer</p>
        </div>
        <nav className="mt-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center px-6 py-3 transition-all duration-200 ${
                  isActive
                    ? "bg-white/20 border-r-4 border-white"
                    : "hover:bg-white/10"
                }`}
              >
                <Icon className="mr-3" size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 ml-64">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;