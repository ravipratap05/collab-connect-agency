
import type { ReactNode } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { getAdminSession } from "../lib/supabase/get-admin-session";
import { createClient as createSupabaseClient } from "../lib/supabase/client";
import {
  LayoutDashboard,
  Users,
  Package,
  CalendarDays,
  CreditCard,
  BarChart3,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Menu,
  X,
  Instagram,
  Clapperboard,
  Images,
  MessageCircle,
  Activity,
  Sparkles,
  LogOut,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const isAdmin = await getAdminSession();

    if (!isAdmin) {
      throw redirect({
        to: "/login",
        replace: true,
      });
    }
  },
  component: AdminDashboard,
});

type Client = {
  id: number;
  name: string;
  brand: string;
  initials: string;
  package: string;
  total: number;
  completed: number;
  reels: [number, number];
  stories: [number, number];
  carousels: [number, number];
  start: string;
  expiry: string;
  status: string;
  color: string;
};

const initialClients: Client[] = [
  {
    id: 1,
    name: "Client One",
    brand: "Lifestyle & Fashion",
    initials: "CO",
    package: "Growth",
    total: 16,
    completed: 9,
    reels: [5, 8],
    stories: [3, 6],
    carousels: [1, 2],
    start: "01 Dec 2026",
    expiry: "31 Dec 2026",
    status: "Active",
    color: "#A66A78",
  },
  {
    id: 2,
    name: "Client Two",
    brand: "Beauty & Skincare",
    initials: "CT",
    package: "Starter",
    total: 10,
    completed: 7,
    reels: [4, 6],
    stories: [1, 2],
    carousels: [2, 2],
    start: "01 Dec 2026",
    expiry: "31 Dec 2026",
    status: "Active",
    color: "#9B806D",
  },
  {
    id: 3,
    name: "Client Three",
    brand: "Personal Branding",
    initials: "CT",
    package: "Pro",
    total: 12,
    completed: 5,
    reels: [3, 8],
    stories: [1, 2],
    carousels: [1, 2],
    start: "05 Dec 2026",
    expiry: "04 Jan 2027",
    status: "Active",
    color: "#758A7B",
  },
  {
    id: 4,
    name: "Client Four",
    brand: "Hospitality",
    initials: "CF",
    package: "Growth",
    total: 8,
    completed: 6,
    reels: [3, 4],
    stories: [1, 2],
    carousels: [2, 2],
    start: "01 Dec 2026",
    expiry: "31 Dec 2026",
    status: "Active",
    color: "#9A8298",
  },
  {
    id: 5,
    name: "Client Five",
    brand: "Fitness & Wellness",
    initials: "CF",
    package: "Premium",
    total: 20,
    completed: 10,
    reels: [6, 12],
    stories: [2, 4],
    carousels: [2, 4],
    start: "01 Dec 2026",
    expiry: "31 Dec 2026",
    status: "Active",
    color: "#9B795A",
  },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Clients", icon: Users },
  { label: "Packages", icon: Package },
  { label: "Content Management", icon: Clapperboard },
  { label: "Content Calendar", icon: CalendarDays },
  { label: "Payments", icon: CreditCard },
  { label: "Analytics", icon: BarChart3 },
];

function AdminDashboard() {
  const navigate = useNavigate();

  const [clients] = useState(initialClients);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const supabase = createSupabaseClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      await navigate({
        to: "/login",
        replace: true,
      });
    } catch {
      setLoggingOut(false);
      alert("Logout failed. Please try again.");
    }
  }

  const totals = useMemo(() => {
    return clients.reduce(
      (acc, client) => ({
        pieces: acc.pieces + client.total,
        completed: acc.completed + client.completed,
      }),
      { pieces: 0, completed: 0 }
    );
  }, [clients]);

  const progress = Math.round(
    (totals.completed / totals.pieces) * 100
  );

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.name.toLowerCase().includes(search.toLowerCase()) ||
      client.brand.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" || client.package === activeFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#F3EFF0] text-[#321923]">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#D9CDD1] bg-[#FBF8F8] transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[82px] items-center justify-between border-b border-[#E8DFE1] px-6">
            <div>
              <div className="font-display text-3xl font-semibold tracking-tight text-[#552632]">
                CollabConnect
              </div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#98747D]">
                Agency Management
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-5 pt-7">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#98747D]">
              Workspace
            </p>

            <nav className="space-y-1">
              {navigation.map((item, index) => {
                const Icon = item.icon;
                const active = index === 0;

                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                      active
                        ? "bg-[#552632] font-medium text-white shadow-md"
                        : "text-[#70545D]"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.label === "Clients" && (
                      <span className="ml-auto rounded-full bg-[#F0E1E3] px-2 py-0.5 text-[10px] text-[#552632]">
                        5
                      </span>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl bg-[#F0E5E7] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#552632]">
                <Sparkles size={17} />
                <span className="text-xs font-semibold">
                  Agency Workspace
                </span>
              </div>
              <p className="text-xs leading-5 text-[#70545D]">
                Manage your clients and content operations from one place.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-[#E8DFE1] pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#552632] text-sm font-semibold text-white">
                CC
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Super Admin</p>
                <p className="text-xs text-[#98747D]">Founder Account</p>
              </div>
              <Settings size={18} className="text-[#98747D]" />
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 flex w-full items-center gap-3 rounded-xl border border-[#E1D6D9] bg-white px-4 py-3 text-sm font-medium text-[#702F40] transition hover:bg-[#F0E1E3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={18} />
              {loggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <button
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
        )}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#D9CDD1] bg-[#F9F6F6]/95 px-4 backdrop-blur-md sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-[#D9CDD1] p-2 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#98747D]">
                  Workspace / Overview
                </p>
                <h1 className="font-display text-xl font-semibold sm:text-2xl">
                  Dashboard Overview
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                className="relative rounded-xl border border-[#E0D5D8] bg-white p-2.5 text-[#552632]"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#963E50]" />
              </button>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#552632] text-xs font-semibold text-white">
                  CC
                </div>
                <div>
                  <p className="text-xs font-semibold">CollabConnect</p>
                  <p className="text-[10px] text-[#98747D]">Super Admin</p>
                </div>
                <ChevronDown size={15} className="text-[#98747D]" />
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">
                  Tuesday, December 1, 2026
                </p>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">
                  Welcome back, Founder.
                </h2>
                <p className="mt-2 text-sm text-[#70545D]">
                  Here's what's happening with your agency today.
                </p>
              </div>
              <button className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-medium text-white shadow-lg shadow-[#552632]/15 transition hover:bg-[#713444]">
                <Plus size={17} />
                Add New Client
              </button>
            </section>

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatCard
                title="Total Clients"
                value="05"
                detail="All active clients"
                icon={<Users size={20} />}
                trend="+2 this month"
              />
              <StatCard
                title="Active Packages"
                value="05"
                detail="Currently running"
                icon={<Package size={20} />}
                trend="100% active"
              />
              <StatCard
                title="Total Content"
                value={String(totals.pieces).padStart(2, "0")}
                detail="Assigned deliverables"
                icon={<Clapperboard size={20} />}
                trend="Across 5 clients"
              />
              <StatCard
                title="Completed"
                value={String(totals.completed).padStart(2, "0")}
                detail={`${totals.pieces - totals.completed} remaining`}
                icon={<CheckCircle2 size={20} />}
                trend={`${progress}% overall progress`}
              />
            </section>

            <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">
                      Overall performance
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold">
                      Content Delivery
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">
                    December 2026
                  </span>
                </div>

                <div className="mt-8 flex items-end justify-between">
                  <div>
                    <p className="font-display text-5xl font-semibold text-[#552632]">
                      {progress}%
                    </p>
                    <p className="mt-1 text-xs text-[#98747D]">
                      Overall completion
                    </p>
                  </div>
                  <p className="text-sm text-[#70545D]">
                    <strong className="text-[#552632]">
                      {totals.completed}
                    </strong>{" "}
                    / {totals.pieces} pieces
                  </p>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#E8DFE1]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#552632] to-[#C78F91] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-5 text-xs text-[#70545D]">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#552632]" />
                    {totals.completed} Completed
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D9C9B9]" />
                    {totals.pieces - totals.completed} Pending
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#321923] via-[#552632] to-[#783947] p-6 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.17em] text-white/65">
                    Agency Snapshot
                  </span>
                  <Activity size={19} className="text-[#E6B8BF]" />
                </div>
                <h3 className="mt-5 font-display text-3xl font-semibold">
                  Your agency at a glance.
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  Keep track of client packages, delivery progress and ongoing
                  work in one workspace.
                </p>
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                    <p className="text-2xl font-semibold">05</p>
                    <p className="mt-1 text-[11px] text-white/65">
                      Running clients
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                    <p className="text-2xl font-semibold">
                      {totals.pieces - totals.completed}
                    </p>
                    <p className="mt-1 text-[11px] text-white/65">
                      Pending pieces
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFE1] p-5 sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">
                    Workspace directory
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">
                    Client Management
                  </h3>
                  <p className="mt-1 text-xs text-[#98747D]">
                    Monitor packages and content delivery for every client.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98747D]"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search clients..."
                    className="w-full rounded-xl border border-[#D9CDD1] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#963E50]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 px-5 py-4 sm:px-7">
                {["All", "Starter", "Growth", "Pro", "Premium"].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                      activeFilter === filter
                        ? "bg-[#552632] text-white"
                        : "border border-[#E1D6D9] bg-white text-[#70545D] hover:border-[#963E50]"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]">
                    <tr>
                      <th className="px-7 py-4 font-semibold">Client</th>
                      <th className="px-5 py-4 font-semibold">Package</th>
                      <th className="px-5 py-4 font-semibold">Content Progress</th>
                      <th className="px-5 py-4 font-semibold">Timeline</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE1E3]">
                    {filteredClients.map((client) => {
                      const percent = Math.round(
                        (client.completed / client.total) * 100
                      );

                      return (
                        <tr
                          key={client.id}
                          className="transition hover:bg-[#F7F1F2]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <div
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white"
                                style={{ backgroundColor: client.color }}
                              >
                                {client.initials}
                              </div>
                              <div>
                                <p className="text-sm font-semibold">
                                  {client.name}
                                </p>
                                <p className="mt-1 text-[11px] text-[#98747D]">
                                  {client.brand}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-5">
                            <span className="rounded-lg bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">
                              {client.package}
                            </span>
                          </td>
                          <td className="px-5 py-5">
                            <div className="w-36">
                              <div className="mb-2 flex justify-between text-xs">
                                <span className="font-semibold">
                                  {percent}%
                                </span>
                                <span className="text-[#98747D]">
                                  {client.completed}/{client.total}
                                </span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-[#E8DFE1]">
                                <div
                                  className="h-full rounded-full bg-[#963E50]"
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                              <p className="mt-1 text-[10px] text-[#98747D]">
                                {client.total - client.completed} remaining
                              </p>
                            </div>
                          </td>
                          <td className="px-5 py-5">
                            <p className="text-xs font-medium">{client.start}</p>
                            <p className="mt-1 text-[11px] text-[#98747D]">
                              Till {client.expiry}
                            </p>
                          </td>
                          <td className="px-5 py-5">
                            <span className="flex w-fit items-center gap-1.5 rounded-full bg-[#E7F0E8] px-3 py-1.5 text-[11px] font-medium text-[#416A4A]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#579565]" />
                              {client.status}
                            </span>
                          </td>
                          <td className="px-5 py-5">
                            <button
                              className="rounded-lg border border-[#D9CDD1] bg-white px-3 py-2 text-xs font-medium text-[#552632] hover:bg-[#F0E1E3]"
                              onClick={() =>
                                alert(
                                  `${client.name}\nPackage: ${client.package}\nCompleted: ${client.completed}/${client.total}\nReels: ${client.reels[0]}/${client.reels[1]}\nStories: ${client.stories[0]}/${client.stories[1]}\nCarousels: ${client.carousels[0]}/${client.carousels[1]}`
                                )
                              }
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredClients.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-sm text-[#98747D]"
                        >
                          No matching clients found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#E8DFE1] px-7 py-4 text-xs text-[#98747D]">
                Showing {filteredClients.length} of {clients.length} demo clients
              </div>
            </section>

            <section>
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">
                  Delivery overview
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold">
                  Content Breakdown
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <ContentCard
                  title="Reels"
                  icon={<Instagram size={20} />}
                  completed={21}
                  total={38}
                />
                <ContentCard
                  title="Stories"
                  icon={<MessageCircle size={20} />}
                  completed={8}
                  total={16}
                />
                <ContentCard
                  title="Carousels"
                  icon={<Images size={20} />}
                  completed={8}
                  total={12}
                />
              </div>
            </section>

            <footer className="flex flex-col justify-between gap-2 border-t border-[#D9CDD1] py-5 text-xs text-[#98747D] sm:flex-row">
              <p>© 2026 CollabConnect. All rights reserved.</p>
              <p>Agency Management Workspace · Demo Version</p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  detail,
  icon,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  trend: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#805E68]">{title}</p>
        <div className="rounded-xl bg-[#F0E1E3] p-2 text-[#702F40]">
          {icon}
        </div>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold text-[#552632]">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-[#98747D]">{detail}</p>
      <p className="mt-4 flex items-center gap-1 text-[10px] font-medium text-[#66836C]">
        <ArrowUpRight size={13} />
        {trend}
      </p>
    </div>
  );
}

function ContentCard({
  title,
  icon,
  completed,
  total,
}: {
  title: string;
  icon: ReactNode;
  completed: number;
  total: number;
}) {
  const percent = Math.round((completed / total) * 100);

  return (
    <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F0E1E3] p-3 text-[#702F40]">
            {icon}
          </div>
          <h4 className="font-display text-xl font-semibold">{title}</h4>
        </div>
        <span className="text-sm font-semibold text-[#552632]">
          {percent}%
        </span>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#E8DFE1]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#552632] to-[#C78F91]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-3 flex justify-between text-xs text-[#98747D]">
        <span>{completed} completed</span>
        <span>{total - completed} pending</span>
      </div>
    </div>
  );
}
