
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

import {
  LayoutDashboard,
  FolderKanban,
  Award,
  Code2,
  MessageCircle,
  Bot,
  Settings,
  Droplets,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Overview", path: "/admin", icon: LayoutDashboard },
  { name: "Projects", path: "/admin/projects", icon: FolderKanban },
  { name: "Certificates", path: "/admin/certificates", icon: Award },
  { name: "Tech Stack", path: "/admin/tech-stack", icon: Code2 },
  { name: "Comments", path: "/admin/comments", icon: MessageCircle },
  { name: "Furina Chats", path: "/admin/furina-chats", icon: Bot },
  { name: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);

    const { error } = await supabase.auth.signOut();

    setLoading(false);

    if (error) {
      console.error("Logout gagal:", error.message);
      return;
    }

    navigate("/admin/login", { replace: true });
  };

  return (
    <aside className="fixed left-0 top-0 z-50 hidden h-screen w-64 border-r border-cyan-200/10 bg-[#081625] p-6 md:flex md:flex-col">

      {/* BRAND */}
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-cyan-300/10 p-3">
          <Droplets className="text-cyan-300" size={23} />
        </div>

        <div>
          <h1 className="font-bold tracking-wider text-cyan-100">
            FONTAINE
          </h1>
          <p className="text-xs text-slate-500">ADMIN PANEL</p>
        </div>
      </div>

      {/* MENU */}
      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
        Main Menu
      </p>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all ${
                  isActive
                    ? "border border-cyan-300/20 bg-cyan-300/10 text-cyan-200 shadow-[0_0_20px_rgba(103,232,249,0.06)]"
                    : "text-slate-400 hover:bg-white/5 hover:text-cyan-100"
                }`
              }
            >
              <Icon size={18} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* BOTTOM AREA */}
      <div className="mt-auto space-y-3">

        {/* FONTAINE CONTROL */}
        <div className="rounded-xl border border-cyan-200/10 bg-cyan-300/5 p-4">
          <p className="text-sm font-medium text-cyan-100">
            Fontaine Control
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Manage your digital portfolio.
          </p>
        </div>

        {/* LOGOUT BUTTON */}
        <button
          onClick={handleLogout}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl border border-red-400/10 px-4 py-3 text-sm text-slate-400 transition-all duration-300 hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut size={18} />
          {loading ? "Signing out..." : "Logout"}
        </button>

      </div>
    </aside>
  );
}
