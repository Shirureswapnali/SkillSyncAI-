
import {
  NavLink,
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  Activity,
  Bell,
  BriefcaseBusiness,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Settings2,
  Sparkles,
  Users,
  X,
  Zap,
  Star,
  LogOut
} from "lucide-react";

import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { role, user } = useApp();

  // Client navigation
  const clientItems = [
    ["/overview", "Overview", LayoutDashboard],
    ["/projects", "Projects", FolderKanban],
    ["/messages", "Messages", MessageSquare],
    ["/developers", "Developers", Users],
    ["/reviews", "Reviews", Star],
    ["/settings", "Settings", Settings2]
  ];

  // Developer navigation
  const developerItems = [
    ["/overview", "Overview", LayoutDashboard],
    ["/projects", "Find Projects", FolderKanban],
    ["/bids", "My Proposals", FileCheck2],
    ["/messages", "Messages", MessageSquare],
    ["/reviews", "Reviews", Star],
    ["/settings", "Settings", Settings2]
  ];

  // Select navigation according to registered role
  const items =
    role === "Client"
      ? clientItems
      : role === "Developer"
        ? developerItems
        : [];

  // Current page name
  const currentPage =
    location.pathname === "/overview"
      ? "Overview"
      : location.pathname.startsWith("/projects/")
        ? "Project Details"
        : items.find(([path]) => path === location.pathname)?.[1]
          || "Workspace";

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("skillsync_logged_in");
    localStorage.removeItem("skillsync_user_email");
    localStorage.removeItem("skillsync-role");
    localStorage.removeItem("skillsync-user");

    navigate("/login", { replace: true });
  };

  const userName = user?.name || "User";

  return (
    <div className="app-bg min-h-screen">

      {/* SIDEBAR */}
      <aside
        className={`sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-700 bg-[#172a26] p-4 text-white ${
          open ? "open" : ""
        }`}
      >

        {/* LOGO */}
        <div className="flex items-center gap-2 px-2 py-3 mb-5">

          <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400 text-[#172a26]">
            <Zap size={17} fill="currentColor" />
          </div>

          <b className="text-lg tracking-tight">
            SkillSync
          </b>

          <span className="rounded bg-emerald-400 px-1 text-[9px] font-black text-[#172a26]">
            AI
          </span>

          <button
            className="ml-auto lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={19} />
          </button>

        </div>

        {/* ROLE INFORMATION */}
        <div className="mb-5 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3">

          <div className="text-[10px] font-bold tracking-widest text-emerald-300">
            CURRENT WORKSPACE
          </div>

          <div className="mt-1 text-sm font-bold">
            {role}
          </div>

          <div className="mt-1 text-[10px] text-white/50">
            {role === "Client"
              ? "Hire talented developers"
              : "Find projects and opportunities"}
          </div>

        </div>

        {/* NAVIGATION */}
        <div className="px-2 pb-2 text-[10px] font-black tracking-[.15em] text-white/40">
          WORKSPACE
        </div>

        <nav className="space-y-1">

          {items.map(([to, label, Icon]) => (

            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  isActive
                    ? "bg-white/10 text-white shadow-[inset_3px_0_#4ade80]"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`
              }
            >

              <Icon size={17} />

              {label}

              {label === "Messages" && (
                <span className="ml-auto rounded bg-emerald-400 px-1.5 text-[10px] text-[#172a26]">
                  3
                </span>
              )}

            </NavLink>

          ))}

        </nav>

        {/* SYSTEM STATUS */}
        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3">

          <div className="flex items-center gap-2 text-xs">
            <Activity
              size={14}
              className="text-emerald-300"
            />

            Systems operational
          </div>

          <div className="mt-2 font-mono text-[9px] text-white/40">
            API READY · MOCK MODE
          </div>

        </div>

        {/* USER PROFILE */}
        <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">

          <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-300/20 text-xs font-bold text-emerald-200">
            {userName
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </div>

          <div className="min-w-0 flex-1">

            <div className="truncate text-xs font-bold">
              {userName}
            </div>

            <div className="text-[10px] text-white/50">
              {role} account
            </div>

          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main min-h-screen">

        {/* HEADER */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e5e0d5] bg-[#f7f5ef]/90 px-4 backdrop-blur md:px-8">

          <div className="flex items-center gap-3">

            <button
              className="btn btn-secondary lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={18} />
            </button>

            <div className="text-sm text-slate-500">
              Workspace
              <span className="mx-2">/</span>

              <b className="text-slate-800">
                {currentPage}
              </b>
            </div>

          </div>

          {/* HEADER ACTIONS */}
          <div className="flex items-center gap-2">

            <button className="btn btn-secondary !p-2">
              <Bell size={17} />
            </button>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/projects")}
            >

              <Sparkles size={15} />

              <span className="hidden sm:inline">
                {role === "Client"
                  ? "Post Project"
                  : "Find Work"}
              </span>

            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <div className="p-4 md:p-8">
          {children}
        </div>

      </main>

    </div>
  );
}
