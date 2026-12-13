
// // import {
// //   NavLink,
// //   useLocation,
// //   useNavigate
// // } from "react-router-dom";

// // import {
// //   Activity,
// //   Bell,
// //   BriefcaseBusiness,
// //   FileCheck2,
// //   FolderKanban,
// //   LayoutDashboard,
// //   Menu,
// //   MessageSquare,
// //   Settings2,
// //   Sparkles,
// //   Users,
// //   X,
// //   Zap,
// //   Star,
// //   LogOut
// // } from "lucide-react";

// // import { useState } from "react";
// // import { useApp } from "../context/AppContext";

// // export default function Layout({ children }) {
// //   const [open, setOpen] = useState(false);

// //   const location = useLocation();
// //   const navigate = useNavigate();

// //   const { role, user } = useApp();

// //   // Client navigation
// //   const clientItems = [
// //     ["/overview", "Overview", LayoutDashboard],
// //     ["/projects", "Projects", FolderKanban],
// //     ["/messages", "Messages", MessageSquare],
// //     ["/developers", "Developers", Users],
// //     ["/reviews", "Reviews", Star],
// //     ["/settings", "Settings", Settings2]
// //   ];

// //   // Developer navigation
// //   const developerItems = [
// //     ["/overview", "Overview", LayoutDashboard],
// //     ["/projects", "Find Projects", FolderKanban],
// //     ["/bids", "My Proposals", FileCheck2],
// //     ["/messages", "Messages", MessageSquare],
// //     ["/reviews", "Reviews", Star],
// //     ["/settings", "Settings", Settings2]
// //   ];

// //   // Select navigation according to registered role
// //   const items =
// //     role === "Client"
// //       ? clientItems
// //       : role === "Developer"
// //         ? developerItems
// //         : [];

// //   // Current page name
// //   const currentPage =
// //     location.pathname === "/overview"
// //       ? "Overview"
// //       : location.pathname.startsWith("/projects/")
// //         ? "Project Details"
// //         : items.find(([path]) => path === location.pathname)?.[1]
// //           || "Workspace";

// //   // Logout
// //   const handleLogout = () => {
// //     localStorage.removeItem("skillsync_logged_in");
// //     localStorage.removeItem("skillsync_user_email");
// //     localStorage.removeItem("skillsync-role");
// //     localStorage.removeItem("skillsync-user");

// //     navigate("/login", { replace: true });
// //   };

// //   const userName = user?.name || "User";

// //   return (
// //     <div className="app-bg min-h-screen">

// //       {/* SIDEBAR */}
// //       <aside
// //         className={`sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-700 bg-[#172a26] p-4 text-white ${
// //           open ? "open" : ""
// //         }`}
// //       >

// //         {/* LOGO */}
// //         <div className="flex items-center gap-2 px-2 py-3 mb-5">

// //           <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400 text-[#172a26]">
// //             <Zap size={17} fill="currentColor" />
// //           </div>

// //           <b className="text-lg tracking-tight">
// //             SkillSync
// //           </b>

// //           <span className="rounded bg-emerald-400 px-1 text-[9px] font-black text-[#172a26]">
// //             AI
// //           </span>

// //           <button
// //             className="ml-auto lg:hidden"
// //             onClick={() => setOpen(false)}
// //           >
// //             <X size={19} />
// //           </button>

// //         </div>

// //         {/* ROLE INFORMATION */}
// //         <div className="mb-5 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3">

// //           <div className="text-[10px] font-bold tracking-widest text-emerald-300">
// //             CURRENT WORKSPACE
// //           </div>

// //           <div className="mt-1 text-sm font-bold">
// //             {role}
// //           </div>

// //           <div className="mt-1 text-[10px] text-white/50">
// //             {role === "Client"
// //               ? "Hire talented developers"
// //               : "Find projects and opportunities"}
// //           </div>

// //         </div>

// //         {/* NAVIGATION */}
// //         <div className="px-2 pb-2 text-[10px] font-black tracking-[.15em] text-white/40">
// //           WORKSPACE
// //         </div>

// //         <nav className="space-y-1">

// //           {items.map(([to, label, Icon]) => (

// //             <NavLink
// //               key={to}
// //               to={to}
// //               onClick={() => setOpen(false)}
// //               className={({ isActive }) =>
// //                 `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${
// //                   isActive
// //                     ? "bg-white/10 text-white shadow-[inset_3px_0_#4ade80]"
// //                     : "text-white/60 hover:bg-white/5 hover:text-white"
// //                 }`
// //               }
// //             >

// //               <Icon size={17} />

// //               {label}

// //               {label === "Messages" && (
// //                 <span className="ml-auto rounded bg-emerald-400 px-1.5 text-[10px] text-[#172a26]">
// //                   3
// //                 </span>
// //               )}

// //             </NavLink>

// //           ))}

// //         </nav>

// //         {/* SYSTEM STATUS */}
// //         <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3">

// //           <div className="flex items-center gap-2 text-xs">
// //             <Activity
// //               size={14}
// //               className="text-emerald-300"
// //             />

// //             Systems operational
// //           </div>

// //           <div className="mt-2 font-mono text-[9px] text-white/40">
// //             API READY · MOCK MODE
// //           </div>

// //         </div>

// //         {/* USER PROFILE */}
// //         <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">

// //           <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-300/20 text-xs font-bold text-emerald-200">
// //             {userName
// //               .split(" ")
// //               .map((x) => x[0])
// //               .join("")
// //               .slice(0, 2)}
// //           </div>

// //           <div className="min-w-0 flex-1">

// //             <div className="truncate text-xs font-bold">
// //               {userName}
// //             </div>

// //             <div className="text-[10px] text-white/50">
// //               {role} account
// //             </div>

// //           </div>

// //           <button
// //             onClick={handleLogout}
// //             title="Logout"
// //             className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
// //           >
// //             <LogOut size={17} />
// //           </button>

// //         </div>

// //       </aside>

// //       {/* MAIN CONTENT */}
// //       <main className="main min-h-screen">

// //         {/* HEADER */}
// //         <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e5e0d5] bg-[#f7f5ef]/90 px-4 backdrop-blur md:px-8">

// //           <div className="flex items-center gap-3">

// //             <button
// //               className="btn btn-secondary lg:hidden"
// //               onClick={() => setOpen(true)}
// //             >
// //               <Menu size={18} />
// //             </button>

// //             <div className="text-sm text-slate-500">
// //               Workspace
// //               <span className="mx-2">/</span>

// //               <b className="text-slate-800">
// //                 {currentPage}
// //               </b>
// //             </div>

// //           </div>

// //           {/* HEADER ACTIONS */}
// //           <div className="flex items-center gap-2">

// //             <button className="btn btn-secondary !p-2">
// //               <Bell size={17} />
// //             </button>

// //             <button
// //               className="btn btn-primary"
// //               onClick={() => navigate("/projects")}
// //             >

// //               <Sparkles size={15} />

// //               <span className="hidden sm:inline">
// //                 {role === "Client"
// //                   ? "Post Project"
// //                   : "Find Work"}
// //               </span>

// //             </button>

// //           </div>

// //         </header>

// //         {/* PAGE CONTENT */}
// //         <div className="p-4 md:p-8">
// //           {children}
// //         </div>

// //       </main>

// //     </div>
// //   );
// // }



// import {
//   NavLink,
//   useLocation,
//   useNavigate
// } from "react-router-dom";

// import {
//   Activity,
//   Bell,
//   FileCheck2,
//   FolderKanban,
//   LayoutDashboard,
//   Menu,
//   MessageSquare,
//   Settings2,
//   Sparkles,
//   Users,
//   X,
//   Zap,
//   Star,
//   LogOut
// } from "lucide-react";

// import {
//   useState,
//   useEffect,
//   useCallback
// } from "react";

// import { useApp } from "../context/AppContext";
// import { api } from "../lib/api";


// export default function Layout({ children }) {
//   const [open, setOpen] = useState(false);

//   const [notificationOpen, setNotificationOpen] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);

//   const location = useLocation();
//   const navigate = useNavigate();

//   const { role, user } = useApp();


//   // Client navigation
//   const clientItems = [
//     ["/overview", "Overview", LayoutDashboard],
//     ["/projects", "Projects", FolderKanban],
//     ["/messages", "Messages", MessageSquare],
//     ["/developers", "Developers", Users],
//     ["/reviews", "Reviews", Star],
//     ["/settings", "Settings", Settings2]
//   ];


//   // Developer navigation
//   const developerItems = [
//     ["/overview", "Overview", LayoutDashboard],
//     ["/projects", "Find Projects", FolderKanban],
//     ["/bids", "My Proposals", FileCheck2],
//     ["/messages", "Messages", MessageSquare],
//     ["/reviews", "Reviews", Star],
//     ["/settings", "Settings", Settings2]
//   ];


//   const items =
//     role === "Client"
//       ? clientItems
//       : role === "Developer"
//         ? developerItems
//         : [];


//   const currentPage =
//     location.pathname === "/overview"
//       ? "Overview"
//       : location.pathname.startsWith("/projects/")
//         ? "Project Details"
//         : items.find(([path]) => path === location.pathname)?.[1]
//           || "Workspace";


//   const userName = user?.name || "User";


//   // Fetch notifications from the backend.
//   const fetchNotifications = useCallback(async () => {
//     if (role !== "Developer") {
//       setNotifications([]);
//       setUnreadCount(0);
//       return;
//     }

//     try {
//       const response = await api.get("/notifications");

//       setNotifications(response.data.notifications || []);
//       setUnreadCount(response.data.unread_count || 0);

//     } catch (error) {
//       console.error(
//         "Could not fetch notifications:",
//         error
//       );
//     }
//   }, [role]);


//   // Fetch immediately and refresh every 10 seconds.
//   useEffect(() => {
//     if (role !== "Developer") {
//       setNotifications([]);
//       setUnreadCount(0);
//       return;
//     }

//     fetchNotifications();

//     const interval = setInterval(
//       fetchNotifications,
//       10000
//     );

//     return () => clearInterval(interval);

//   }, [role, fetchNotifications]);


//   // Mark notification as read.
//   const handleNotificationClick = async (notification) => {
//     try {
//       if (!notification.is_read) {
//         const response = await api.patch(
//           `/notifications/${notification.id}/read`
//         );

//         setNotifications((previous) =>
//           previous.map((item) =>
//             item.id === notification.id
//               ? { ...item, is_read: true }
//               : item
//           )
//         );

//         setUnreadCount(
//           response.data.unread_count ?? 0
//         );
//       }

//       setNotificationOpen(false);

//       // Open the existing Find Projects page.
//       navigate("/projects");

//     } catch (error) {
//       console.error(
//         "Could not mark notification as read:",
//         error
//       );

//       fetchNotifications();
//     }
//   };


//   // Logout
//   const handleLogout = () => {
//     localStorage.removeItem("skillsync_logged_in");
//     localStorage.removeItem("skillsync_user_email");
//     localStorage.removeItem("skillsync-role");
//     localStorage.removeItem("skillsync-user");
//     localStorage.removeItem("skillsync_token");
//     localStorage.removeItem("skillsync_user_data");

//     navigate("/login", { replace: true });
//   };


//   return (
//     <div className="app-bg min-h-screen">

//       {/* SIDEBAR */}
//       <aside
//         className={`sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-700 bg-[#172a26] p-4 text-white ${
//           open ? "open" : ""
//         }`}
//       >

//         {/* LOGO */}
//         <div className="flex items-center gap-2 px-2 py-3 mb-5">

//           <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400 text-[#172a26]">
//             <Zap size={17} fill="currentColor" />
//           </div>

//           <b className="text-lg tracking-tight">
//             SkillSync
//           </b>

//           <span className="rounded bg-emerald-400 px-1 text-[9px] font-black text-[#172a26]">
//             AI
//           </span>

//           <button
//             className="ml-auto lg:hidden"
//             onClick={() => setOpen(false)}
//           >
//             <X size={19} />
//           </button>

//         </div>


//         {/* ROLE INFORMATION */}
//         <div className="mb-5 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3">

//           <div className="text-[10px] font-bold tracking-widest text-emerald-300">
//             CURRENT WORKSPACE
//           </div>

//           <div className="mt-1 text-sm font-bold">
//             {role}
//           </div>

//           <div className="mt-1 text-[10px] text-white/50">
//             {role === "Client"
//               ? "Hire talented developers"
//               : "Find projects and opportunities"}
//           </div>

//         </div>


//         {/* NAVIGATION */}
//         <div className="px-2 pb-2 text-[10px] font-black tracking-[.15em] text-white/40">
//           WORKSPACE
//         </div>

//         <nav className="space-y-1">

//           {items.map(([to, label, Icon]) => (

//             <NavLink
//               key={to}
//               to={to}
//               onClick={() => setOpen(false)}
//               className={({ isActive }) =>
//                 `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${
//                   isActive
//                     ? "bg-white/10 text-white shadow-[inset_3px_0_#4ade80]"
//                     : "text-white/60 hover:bg-white/5 hover:text-white"
//                 }`
//               }
//             >

//               <Icon size={17} />

//               {label}

//               {label === "Messages" && (
//                 <span className="ml-auto rounded bg-emerald-400 px-1.5 text-[10px] text-[#172a26]">
//                   3
//                 </span>
//               )}

//             </NavLink>

//           ))}

//         </nav>


//         {/* SYSTEM STATUS */}
//         <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3">

//           <div className="flex items-center gap-2 text-xs">
//             <Activity
//               size={14}
//               className="text-emerald-300"
//             />

//             Systems operational
//           </div>

//           <div className="mt-2 font-mono text-[9px] text-white/40">
//             API READY
//           </div>

//         </div>


//         {/* USER PROFILE */}
//         <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">

//           <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-300/20 text-xs font-bold text-emerald-200">
//             {userName
//               .split(" ")
//               .map((x) => x[0])
//               .join("")
//               .slice(0, 2)}
//           </div>

//           <div className="min-w-0 flex-1">

//             <div className="truncate text-xs font-bold">
//               {userName}
//             </div>

//             <div className="text-[10px] text-white/50">
//               {role} account
//             </div>

//           </div>

//           <button
//             onClick={handleLogout}
//             title="Logout"
//             className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
//           >
//             <LogOut size={17} />
//           </button>

//         </div>

//       </aside>


//       {/* MAIN CONTENT */}
//       <main className="main min-h-screen">

//         {/* HEADER */}
//         <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e5e0d5] bg-[#f7f5ef]/90 px-4 backdrop-blur md:px-8">

//           <div className="flex items-center gap-3">

//             <button
//               className="btn btn-secondary lg:hidden"
//               onClick={() => setOpen(true)}
//             >
//               <Menu size={18} />
//             </button>

//             <div className="text-sm text-slate-500">
//               Workspace
//               <span className="mx-2">/</span>

//               <b className="text-slate-800">
//                 {currentPage}
//               </b>
//             </div>

//           </div>


//           {/* HEADER ACTIONS */}
//           <div className="flex items-center gap-2">

//             {/* NOTIFICATION BELL - DEVELOPERS ONLY */}
//             {role === "Developer" && (

//               <div className="relative">

//                 <button
//                   type="button"
//                   onClick={() => {
//                     setNotificationOpen((previous) => !previous);
//                     fetchNotifications();
//                   }}
//                   className="btn btn-secondary relative !p-2"
//                   aria-label="Notifications"
//                 >

//                   <Bell size={17} />

//                   {unreadCount > 0 && (
//                     <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#f7f5ef] bg-red-500 px-1 text-[10px] font-bold text-white">
//                       {unreadCount > 99 ? "99+" : unreadCount}
//                     </span>
//                   )}

//                 </button>


//                 {/* NOTIFICATION DROPDOWN */}
//                 {notificationOpen && (

//                   <>

//                     <button
//                       className="fixed inset-0 z-30 cursor-default"
//                       aria-label="Close notifications"
//                       onClick={() => setNotificationOpen(false)}
//                     />

//                     <div className="absolute right-0 z-40 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

//                       <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">

//                         <div className="font-bold text-slate-800">
//                           Notifications
//                         </div>

//                         <span className="text-xs text-slate-500">
//                           {unreadCount} unread
//                         </span>

//                       </div>


//                       <div className="max-h-[400px] overflow-y-auto">

//                         {notifications.length === 0 ? (

//                           <div className="px-4 py-8 text-center text-sm text-slate-500">
//                             No notifications yet.
//                           </div>

//                         ) : (

//                           notifications.map((notification) => (

//                             <button
//                               key={notification.id}
//                               type="button"
//                               onClick={() =>
//                                 handleNotificationClick(notification)
//                               }
//                               className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 ${
//                                 notification.is_read
//                                   ? "bg-white"
//                                   : "bg-emerald-50/70"
//                               }`}
//                             >

//                               <span
//                                 className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
//                                   notification.is_read
//                                     ? "bg-slate-300"
//                                     : "bg-red-500"
//                                 }`}
//                               />

//                               <span className="min-w-0 flex-1">

//                                 <span className="block text-sm font-bold text-slate-800">
//                                   {notification.title}
//                                 </span>

//                                 <span className="mt-1 block text-xs leading-5 text-slate-600">
//                                   {notification.message}
//                                 </span>

//                                 <span className="mt-1 block text-[11px] text-slate-400">
//                                   {notification.client_name}
//                                 </span>

//                               </span>

//                             </button>

//                           ))

//                         )}

//                       </div>

//                     </div>

//                   </>

//                 )}

//               </div>

//             )}


//             {/* EXISTING POST PROJECT / FIND WORK BUTTON */}
//             <button
//               className="btn btn-primary"
//               onClick={() => navigate("/projects")}
//             >

//               <Sparkles size={15} />

//               <span className="hidden sm:inline">
//                 {role === "Client"
//                   ? "Post Project"
//                   : "Find Work"}
//               </span>

//             </button>

//           </div>

//         </header>


//         {/* PAGE CONTENT */}
//         <div className="p-4 md:p-8">
//           {children}
//         </div>

//       </main>

//     </div>
//   );
// }



import {
  NavLink,
  useLocation,
  useNavigate
} from "react-router-dom";

import {
  Activity,
  Bell,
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

import {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import { useApp } from "../context/AppContext";
import { api } from "../lib/api";

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // New notification popup
  const [toastNotification, setToastNotification] = useState(null);

  // Track notification IDs already seen in this session.
  const knownNotificationIds = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  const { role, user } = useApp();

  const clientItems = [
    ["/overview", "Overview", LayoutDashboard],
    ["/projects", "Projects", FolderKanban],
    ["/messages", "Messages", MessageSquare],
    ["/developers", "Developers", Users],
    ["/reviews", "Reviews", Star],
    ["/settings", "Settings", Settings2]
  ];

  const developerItems = [
    ["/overview", "Overview", LayoutDashboard],
    ["/projects", "Find Projects", FolderKanban],
    ["/bids", "My Proposals", FileCheck2],
    ["/messages", "Messages", MessageSquare],
    ["/reviews", "Reviews", Star],
    ["/settings", "Settings", Settings2]
  ];

  const items =
    role === "Client"
      ? clientItems
      : role === "Developer"
        ? developerItems
        : [];

  const currentPage =
    location.pathname === "/overview"
      ? "Overview"
      : location.pathname.startsWith("/projects/")
        ? "Project Details"
        : items.find(([path]) => path === location.pathname)?.[1]
          || "Workspace";

  const userName = user?.name || "User";

  // Only unread notifications are shown in the dropdown.
  const unreadNotifications = notifications.filter(
    (notification) => !notification.is_read
  );

  // Fetch notifications and detect newly arrived ones.
  const fetchNotifications = useCallback(async () => {
    if (role !== "Developer") {
      setNotifications([]);
      setUnreadCount(0);
      setToastNotification(null);
      knownNotificationIds.current = null;
      return;
    }

    try {
      const response = await api.get("/notifications");

      const latestNotifications =
        response.data.notifications || [];

      setNotifications(latestNotifications);
      setUnreadCount(response.data.unread_count || 0);

      const currentIds = new Set(
        latestNotifications.map((item) => item.id)
      );

      // First fetch: remember existing notifications
      // without showing old notifications as new popups.
     if (knownNotificationIds.current === null) {
  knownNotificationIds.current = new Set(
    fetchedNotifications.map((n) => n.id)
  );

  // Show the latest unread notification on initial login.
  const latestUnread = fetchedNotifications.find(
    (notification) => !notification.is_read
  );

  if (latestUnread) {
    setToastNotification(latestUnread);
  }

  return;
}

      // Detect notifications that arrived since last fetch.
      const newNotifications = latestNotifications.filter(
        (item) => !knownNotificationIds.current.has(item.id)
      );

      knownNotificationIds.current = currentIds;

      if (newNotifications.length > 0) {
        const newestUnread = newNotifications.find(
          (item) => !item.is_read
        );

        if (newestUnread) {
          setToastNotification(newestUnread);
        }
      }

    } catch (error) {
      console.error(
        "Could not fetch notifications:",
        error
      );
    }
  }, [role]);

  // Initial fetch and automatic refresh every 10 seconds.
  useEffect(() => {
    if (role !== "Developer") {
      setNotifications([]);
      setUnreadCount(0);
      setToastNotification(null);
      knownNotificationIds.current = null;
      return;
    }

    fetchNotifications();

    const interval = setInterval(
      fetchNotifications,
      10000
    );

    return () => clearInterval(interval);
  }, [role, fetchNotifications]);


  // Refresh notifications immediately after one is marked as read.
useEffect(() => {
  const handleNotificationUpdate = () => {
    fetchNotifications();
  };

  window.addEventListener(
    "skillsync-notifications-updated",
    handleNotificationUpdate
  );

  return () => {
    window.removeEventListener(
      "skillsync-notifications-updated",
      handleNotificationUpdate
    );
  };
}, [fetchNotifications]);

  // Automatically dismiss popup after 7 seconds.
  useEffect(() => {
    if (!toastNotification) return;

    const timer = setTimeout(() => {
      setToastNotification(null);
    }, 7000);

    return () => clearTimeout(timer);
  }, [toastNotification]);

  // Navigate to the specific project.
  // Do not mark the notification as read here.
  const handleNotificationClick = (notification) => {
    if (!notification.project_id) {
      console.error(
        "Project ID is missing from notification:",
        notification
      );
      return;
    }

    setToastNotification(null);
    setNotificationOpen(false);

    navigate(`/projects/${notification.project_id}`, {
      state: {
        notificationId: notification.id
      }
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("skillsync_logged_in");
    localStorage.removeItem("skillsync_user_email");
    localStorage.removeItem("skillsync-role");
    localStorage.removeItem("skillsync-user");
    localStorage.removeItem("skillsync_token");
    localStorage.removeItem("skillsync_user_data");

    navigate("/login", { replace: true });
  };

  return (
    <div className="app-bg min-h-screen">

      {/* TOP NOTIFICATION POPUP */}
      {role === "Developer" && toastNotification && (
        <div className="fixed left-1/2 top-5 z-[100] w-[min(700px,calc(100vw-32px))] -translate-x-1/2 animate-in slide-in-from-top-4 fade-in duration-300">

          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-2xl">

            {/* Notification icon */}
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Bell size={21} />
            </div>

            {/* Notification content */}
            <button
              type="button"
              onClick={() =>
                handleNotificationClick(toastNotification)
              }
              className="min-w-0 flex-1 text-left"
            >
              <div className="flex items-center gap-2">

                <span className="text-sm font-bold text-slate-900">
                  New project from {toastNotification.client_name}
                </span>

                <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" />

              </div>

              <p className="mt-1 truncate text-sm text-slate-600">
                {toastNotification.project_title}
              </p>

              <p className="mt-1 text-xs font-medium text-emerald-700">
                Click to view project
              </p>
            </button>

            {/* Dismiss popup only. Does not mark as read. */}
            <button
              type="button"
              onClick={() => setToastNotification(null)}
              aria-label="Dismiss notification popup"
              title="Dismiss"
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X size={19} />
            </button>

          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside
        className={`sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-700 bg-[#172a26] p-4 text-white ${
          open ? "open" : ""
        }`}
      >

        <div className="mb-5 flex items-center gap-2 px-2 py-3">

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

        <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-3">

          <div className="flex items-center gap-2 text-xs">
            <Activity
              size={14}
              className="text-emerald-300"
            />

            Systems operational
          </div>

          <div className="mt-2 font-mono text-[9px] text-white/40">
            API READY
          </div>

        </div>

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

          <div className="flex items-center gap-2">

            {/* NOTIFICATION BELL */}
            {role === "Developer" && (
              <div className="relative">

                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen((previous) => !previous);
                    fetchNotifications();
                  }}
                  className="btn btn-secondary relative !p-2"
                  aria-label="Notifications"
                >

                  <Bell size={17} />

                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#f7f5ef] bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}

                </button>

                {/* NOTIFICATION DROPDOWN */}
                {notificationOpen && (
                  <>

                    <button
                      className="fixed inset-0 z-30 cursor-default"
                      aria-label="Close notifications"
                      onClick={() => setNotificationOpen(false)}
                    />

                    <div className="absolute right-0 z-40 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">

                        <div className="font-bold text-slate-800">
                          Notifications
                        </div>

                        <span className="text-xs text-slate-500">
                          {unreadCount} unread
                        </span>

                      </div>

                      <div className="max-h-[400px] overflow-y-auto">

                        {unreadNotifications.length === 0 ? (

                          <div className="px-4 py-8 text-center text-sm text-slate-500">
                            No unread notifications.
                          </div>

                        ) : (

                          unreadNotifications.map((notification) => (
                            <button
                              key={notification.id}
                              type="button"
                              onClick={() =>
                                handleNotificationClick(notification)
                              }
                              className="flex w-full gap-3 border-b border-slate-100 bg-emerald-50/70 px-4 py-3 text-left transition hover:bg-slate-50"
                            >

                              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />

                              <span className="min-w-0 flex-1">

                                <span className="block text-sm font-bold text-slate-800">
                                  {notification.title}
                                </span>

                                <span className="mt-1 block text-xs leading-5 text-slate-600">
                                  {notification.message}
                                </span>

                                <span className="mt-1 block text-[11px] text-slate-400">
                                  {notification.client_name}
                                </span>

                              </span>

                            </button>
                          ))

                        )}

                      </div>

                    </div>

                  </>
                )}

              </div>
            )}

            {/* EXISTING HEADER BUTTON */}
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

        <div className="p-4 md:p-8">
          {children}
        </div>

      </main>

    </div>
  );
}

