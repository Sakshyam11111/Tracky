import { NavLink, Outlet } from "react-router-dom";
import { Activity, LayoutDashboard, Link2, LogOut, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const menu = [
  { to: "/", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/links", icon: Link2, label: "Tracking Links" },
  { to: "/visitors", icon: Users, label: "Visitors" },
];

const linkClass = ({ isActive }) =>
  `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`;

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  return <div className="min-h-screen md:flex">
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5 md:flex">
      <div className="mb-10 flex items-center gap-3">
        <div className="rounded-xl bg-blue-600 p-2 text-white"><Activity size={22} /></div>
        <span className="text-xl font-bold tracking-tight">Trackly</span>
      </div>
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
      <nav className="space-y-1">
        {menu.map(({ to, icon: Icon, label, end }) =>
          <NavLink key={to} to={to} end={end} className={linkClass}><Icon size={18} />{label}</NavLink>)}
      </nav>
      <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500"><ShieldCheck size={17} /> Privacy-first analytics</div>
    </aside>

    <main className="min-w-0 flex-1">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 md:px-8">
        <nav className="flex gap-1 md:hidden">
          {menu.map(({ to, icon: Icon, label, end }) =>
            <NavLink key={to} to={to} end={end} aria-label={label} className={linkClass}><Icon size={18} /></NavLink>)}
        </nav>
        <p className="hidden text-sm text-slate-500 md:block">Monitor your consent-based visitor analytics</p>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-500 sm:block">{user?.email}</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold uppercase text-blue-700">{user?.email?.[0]}</div>
          <button onClick={logout} title="Sign out" aria-label="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><LogOut size={18} /></button>
        </div>
      </header>
      <div className="space-y-8 p-6 md:p-8"><Outlet /></div>
    </main>
  </div>;
}
