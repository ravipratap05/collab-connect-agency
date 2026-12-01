
import type { ReactNode, FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { getAdminSession } from "../lib/supabase/get-admin-session";
import { createClient as createSupabaseClient } from "../lib/supabase/client";
import {
  LayoutDashboard, Users, Package, CalendarDays, CreditCard,
  BarChart3, Settings, Search, Bell, Plus, ArrowUpRight,
  CheckCircle2, ChevronDown, Menu, X, Instagram,
  Clapperboard, Images, MessageCircle, Activity, Sparkles,
  LogOut, Loader2, AlertCircle, RefreshCw,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const isAdmin = await getAdminSession();
    if (!isAdmin) throw redirect({ to: "/login", replace: true });
  },
  component: AdminDashboard,
});

type PackageRecord = {
  id: string;
  name: string;
  price: number;
  reels_total: number;
  stories_total: number;
  carousels_total: number;
  posts_total: number;
  market: string;
  currency: string;
};

type ClientRecord = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  package_id: string | null;
  start_date: string | null;
  expiry_date: string | null;
  status: string | null;
  business_name: string | null;
  notes: string | null;
  package_price: number | null;
  agreed_price: number | null;
  currency: string | null;
  discount_note: string | null;
};

type ContentRecord = {
  id: string;
  client_id: string;
  content_type: string;
  status: string;
};

type PaymentRecord = {
  id: string;
  client_id: string;
  amount: number;
  status: string;
};

type ClientView = {
  id: string;
  name: string;
  email: string;
  brand: string;
  phone: string;
  package: string;
  packageId: string;
  price: number;
  agreedPrice: number;
  currency: string;
  start: string;
  expiry: string;
  status: string;
  total: number;
  completed: number;
  reels: [number, number];
  stories: [number, number];
  carousels: [number, number];
  posts: [number, number];
  notes: string;
  discountNote: string;
};

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Clients", icon: Users },
  { label: "Packages", icon: Package },
  { label: "Content Management", icon: Clapperboard },
  { label: "Content Calendar", icon: CalendarDays },
  { label: "Payments", icon: CreditCard },
  { label: "Analytics", icon: BarChart3 },
];

const emptyClient = {
  name: "",
  business_name: "",
  email: "",
  phone: "",
  market: "IN",
  package_id: "",
  package_price: "",
  agreed_price: "",
  currency: "INR",
  start_date: "",
  expiry_date: "",
  status: "active",
  discount_note: "",
  notes: "",
};

function formatDate(value: string | null) {
  if (!value) return "Not set";
  return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "").join("") || "CL";
}

function money(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function getErrorMessage(err: unknown) {
  if (typeof err === "object" && err !== null) {
    const dbError = err as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    return [
      dbError.message,
      dbError.details,
      dbError.hint,
      dbError.code ? `Error code: ${dbError.code}` : "",
    ].filter(Boolean).join(" | ") || "Unknown database error.";
  }

  return String(err || "Unknown error.");
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [clients, setClients] = useState<ClientView[]>([]);
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [content, setContent] = useState<ContentRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddClient, setShowAddClient] = useState(false);
  const [savingClient, setSavingClient] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [newClient, setNewClient] = useState(emptyClient);

  const availablePackages = packages.filter((item) => {
    const market = String(item.market || "").trim().toLowerCase();

    return newClient.market === "IN"
      ? market === "in" || market === "india"
      : market === "international";
  });

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseClient() as any;

      const [clientsResult, packagesResult, contentResult, paymentsResult] =
        await Promise.all([
          supabase.from("clients").select(
            "id,name,email,phone,package_id,start_date,expiry_date,status,business_name,notes,package_price,agreed_price,currency,discount_note"
          ).order("created_at", { ascending: false }),

          supabase.from("packages").select(
            "id,name,price,reels_total,stories_total,carousels_total,posts_total,market,currency"
          ),

          supabase.from("content_items").select(
            "id,client_id,content_type,status"
          ),

          supabase.from("payments").select(
            "id,client_id,amount,status"
          ),
        ]);

      const firstError =
        clientsResult.error || packagesResult.error ||
        contentResult.error || paymentsResult.error;

      if (firstError) throw firstError;

      const clientRows = (clientsResult.data ?? []) as ClientRecord[];
      const packageRows = (packagesResult.data ?? []) as PackageRecord[];
      const contentRows = (contentResult.data ?? []) as ContentRecord[];
      const paymentRows = (paymentsResult.data ?? []) as PaymentRecord[];

      const packageMap = new Map(packageRows.map((item) => [item.id, item]));
      const contentByClient = new Map<string, ContentRecord[]>();

      contentRows.forEach((item) => {
        const existing = contentByClient.get(item.client_id) ?? [];
        existing.push(item);
        contentByClient.set(item.client_id, existing);
      });

      const mappedClients: ClientView[] = clientRows.map((client) => {
        const assignedPackage = client.package_id
          ? packageMap.get(client.package_id)
          : undefined;

        const items = contentByClient.get(client.id) ?? [];

        const countType = (type: string) => {
          const matching = items.filter(
            (item) => item.content_type?.toLowerCase() === type
          );
          const completed = matching.filter(
            (item) => item.status?.toLowerCase() === "completed"
          ).length;
          return [completed, matching.length] as [number, number];
        };

        return {
          id: client.id,
          name: client.name,
          email: client.email,
          brand: client.business_name || "Business not specified",
          phone: client.phone || "",
          package: assignedPackage?.name || "No package",
          packageId: client.package_id || "",
          price: Number(client.package_price ?? assignedPackage?.price ?? 0),
          agreedPrice: Number(
            client.agreed_price ??
            client.package_price ??
            assignedPackage?.price ?? 0
          ),
          currency: client.currency || assignedPackage?.currency || "INR",
          start: formatDate(client.start_date),
          expiry: formatDate(client.expiry_date),
          status: client.status || "Pending",
          total: items.length,
          completed: items.filter(
            (item) => item.status?.toLowerCase() === "completed"
          ).length,
          reels: countType("reel"),
          stories: countType("story"),
          carousels: countType("carousel"),
          posts: countType("post"),
          notes: client.notes || "",
          discountNote: client.discount_note || "",
        };
      });

      setClients(mappedClients);
      setPackages(packageRows);
      setContent(contentRows);
      setPayments(paymentRows);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  function handleMarketChange(market: string) {
    setNewClient({
      ...emptyClient,
      market,
      currency: market === "IN" ? "INR" : "USD",
    });
  }

  function handlePackageChange(packageId: string) {
    const selected = availablePackages.find((item) => item.id === packageId);

    setNewClient((previous) => ({
      ...previous,
      package_id: packageId,
      package_price: selected ? String(selected.price) : "",
      agreed_price: selected ? String(selected.price) : "",
      currency: selected?.currency || previous.currency,
    }));
  }

  async function handleAddClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage("");

    if (!newClient.name.trim()) {
      setFormMessage("Please enter the client's name.");
      return;
    }

    if (!newClient.email.trim()) {
      setFormMessage("Please enter the client's email address.");
      return;
    }

    const selected = packages.find(
      (item) => item.id === newClient.package_id
    );

    if (!selected) {
      setFormMessage("Please select a valid package.");
      return;
    }

    const originalPrice = Number(newClient.package_price);
    const agreedPrice = Number(newClient.agreed_price);

    if (
      newClient.package_price === "" ||
      newClient.agreed_price === "" ||
      !Number.isFinite(originalPrice) ||
      originalPrice < 0 ||
      !Number.isFinite(agreedPrice) ||
      agreedPrice < 0
    ) {
      setFormMessage("Please enter valid package and agreed prices.");
      return;
    }

    if (
      newClient.start_date &&
      newClient.expiry_date &&
      newClient.expiry_date < newClient.start_date
    ) {
      setFormMessage("Expiry date cannot be earlier than start date.");
      return;
    }

    setSavingClient(true);

    try {
      const supabase = createSupabaseClient() as any;

      const clientData = {
        name: newClient.name.trim(),
        business_name: newClient.business_name.trim() || null,
        email: newClient.email.trim(),
        phone: newClient.phone.trim() || null,
        package_id: selected.id,
        package_price: originalPrice,
        agreed_price: agreedPrice,
        currency: newClient.currency,
        discount_note: newClient.discount_note.trim() || null,
        start_date: newClient.start_date || null,
        expiry_date: newClient.expiry_date || null,
        status: newClient.status,
        notes: newClient.notes.trim() || null,
      };

      const { data, error: insertError } = await supabase
        .from("clients")
        .insert(clientData)
        .select("id")
        .single();

      if (insertError) throw insertError;
      if (!data?.id) {
        throw new Error("Client was not returned after saving. Please refresh and check the Clients table.");
      }

      setNewClient(emptyClient);
      setFormMessage("");
      setShowAddClient(false);
      await loadDashboard();
    } catch (err: unknown) {
      console.error("Add client error:", err);
      setFormMessage(getErrorMessage(err));
    } finally {
      setSavingClient(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const supabase = createSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await navigate({ to: "/login", replace: true });
    } catch {
      setLoggingOut(false);
      alert("Logout failed. Please try again.");
    }
  }

  const totals = useMemo(() => {
    const pieces = content.length;
    const completed = content.filter(
      (item) => item.status?.toLowerCase() === "completed"
    ).length;

    const count = (type: string) => {
      const items = content.filter(
        (item) => item.content_type?.toLowerCase() === type
      );
      return [
        items.filter((item) => item.status?.toLowerCase() === "completed").length,
        items.length,
      ] as [number, number];
    };

    const paid = payments.filter(
      (item) => item.status?.toLowerCase() === "paid"
    ).reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const pending = payments.filter(
      (item) => item.status?.toLowerCase() === "pending"
    ).reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      pieces,
      completed,
      remaining: pieces - completed,
      progress: pieces ? Math.round((completed / pieces) * 100) : 0,
      paid,
      pending,
      activeClients: clients.filter(
        (client) => client.status.toLowerCase() === "active"
      ).length,
      reels: count("reel"),
      stories: count("story"),
      carousels: count("carousel"),
    };
  }, [clients, content, payments]);

  const filteredClients = clients.filter((client) => {
    const term = search.toLowerCase();
    const matchesSearch =
      client.name.toLowerCase().includes(term) ||
      client.brand.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term);

    return matchesSearch &&
      (activeFilter === "All" || client.package === activeFilter);
  });

  return (
    <div className="min-h-screen bg-[#F3EFF0] text-[#321923]">
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#D9CDD1] bg-[#FBF8F8] transition-transform duration-300 lg:static lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[82px] items-center justify-between border-b border-[#E8DFE1] px-6">
            <div>
              <div className="font-display text-3xl font-semibold tracking-tight text-[#552632]">CollabConnect</div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#98747D]">Agency Management</div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 lg:hidden" aria-label="Close sidebar"><X size={20} /></button>
          </div>

          <div className="px-5 pt-7">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#98747D]">Workspace</p>
            <nav className="space-y-1">
              {navigation.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${index === 0 ? "bg-[#552632] font-medium text-white shadow-md" : "text-[#70545D]"}`}>
                    <Icon size={18} /><span>{item.label}</span>
                    {item.label === "Clients" && <span className="ml-auto rounded-full bg-[#F0E1E3] px-2 py-0.5 text-[10px] text-[#552632]">{clients.length}</span>}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl bg-[#F0E5E7] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#552632]"><Sparkles size={17} /><span className="text-xs font-semibold">Agency Workspace</span></div>
              <p className="text-xs leading-5 text-[#70545D]">Manage your clients and content operations from one place.</p>
            </div>
            <div className="mt-5 flex items-center gap-3 border-t border-[#E8DFE1] pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#552632] text-sm font-semibold text-white">CC</div>
              <div className="min-w-0 flex-1"><p className="text-sm font-semibold">Super Admin</p><p className="text-xs text-[#98747D]">Founder Account</p></div>
              <Settings size={18} className="text-[#98747D]" />
            </div>
            <button onClick={handleLogout} disabled={loggingOut} className="mt-4 flex w-full items-center gap-3 rounded-xl border border-[#E1D6D9] bg-white px-4 py-3 text-sm font-medium text-[#702F40] transition hover:bg-[#F0E1E3] disabled:opacity-50">
              <LogOut size={18} />{loggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </aside>

        {sidebarOpen && <button className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar overlay" />}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#D9CDD1] bg-[#F9F6F6]/95 px-4 backdrop-blur-md sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="rounded-lg border border-[#D9CDD1] p-2 lg:hidden" aria-label="Open sidebar"><Menu size={20} /></button>
              <div><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#98747D]">Workspace / Overview</p><h1 className="font-display text-xl font-semibold sm:text-2xl">Dashboard Overview</h1></div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative rounded-xl border border-[#E0D5D8] bg-white p-2.5 text-[#552632]" aria-label="Notifications"><Bell size={18} /></button>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#552632] text-xs font-semibold text-white">CC</div>
                <div><p className="text-xs font-semibold">CollabConnect</p><p className="text-[10px] text-[#98747D]">Super Admin</p></div>
                <ChevronDown size={15} className="text-[#98747D]" />
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Agency live overview</p>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">Welcome back, Founder.</h2>
                <p className="mt-2 text-sm text-[#70545D]">Here's what's happening with your agency today.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => void loadDashboard()} className="flex items-center justify-center gap-2 rounded-xl border border-[#D9CDD1] bg-white px-4 py-3 text-sm font-medium text-[#552632]"><RefreshCw size={16} /> Refresh</button>
                <button onClick={() => { setFormMessage(""); setNewClient(emptyClient); setShowAddClient(true); }} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-medium text-white shadow-lg shadow-[#552632]/15 transition hover:bg-[#713444]"><Plus size={17} /> Add New Client</button>
              </div>
            </section>

            {error && <div className="flex flex-col gap-3 rounded-2xl border border-[#E5CDD2] bg-[#F8ECEE] p-5 text-sm text-[#702F40] sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-2"><AlertCircle size={19} className="mt-0.5 shrink-0" /><span>{error}</span></div><button onClick={() => void loadDashboard()} className="font-semibold underline">Try again</button></div>}

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatCard title="Total Clients" value={loading ? "—" : String(clients.length).padStart(2, "0")} detail="All registered clients" icon={<Users size={20} />} trend={`${totals.activeClients} active`} />
              <StatCard title="Active Packages" value={loading ? "—" : String(clients.filter((c) => c.packageId).length).padStart(2, "0")} detail="Clients with a package" icon={<Package size={20} />} trend={`${packages.length} packages available`} />
              <StatCard title="Total Content" value={loading ? "—" : String(totals.pieces).padStart(2, "0")} detail="Items in content tracker" icon={<Clapperboard size={20} />} trend={`${totals.remaining} remaining`} />
              <StatCard title="Completed" value={loading ? "—" : String(totals.completed).padStart(2, "0")} detail={`${totals.remaining} remaining`} icon={<CheckCircle2 size={20} />} trend={`${totals.progress}% overall progress`} />
            </section>

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Collected Revenue" value={loading ? "—" : money(totals.paid)} detail="Payments marked as paid" icon={<CreditCard size={20} />} trend="From payment records" />
              <StatCard title="Pending Payments" value={loading ? "—" : money(totals.pending)} detail="Payments marked as pending" icon={<Activity size={20} />} trend="Needs follow-up" />
            </section>

            <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Overall performance</p><h3 className="mt-2 font-display text-2xl font-semibold">Content Delivery</h3></div><span className="rounded-full bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">Live data</span></div>
                <div className="mt-8 flex items-end justify-between"><div><p className="font-display text-5xl font-semibold text-[#552632]">{loading ? "—" : `${totals.progress}%`}</p><p className="mt-1 text-xs text-[#98747D]">Overall completion</p></div><p className="text-sm text-[#70545D]"><strong className="text-[#552632]">{totals.completed}</strong> / {totals.pieces} pieces</p></div>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#E8DFE1]"><div className="h-full rounded-full bg-gradient-to-r from-[#552632] to-[#C78F91] transition-all" style={{ width: `${totals.progress}%` }} /></div>
                <div className="mt-5 flex flex-wrap gap-5 text-xs text-[#70545D]"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#552632]" />{totals.completed} Completed</span><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#D9C9B9]" />{totals.remaining} Pending</span></div>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-[#321923] via-[#552632] to-[#783947] p-6 text-white shadow-lg">
                <div className="flex items-center justify-between"><span className="text-xs font-medium uppercase tracking-[0.17em] text-white/65">Agency Snapshot</span><Activity size={19} className="text-[#E6B8BF]" /></div>
                <h3 className="mt-5 font-display text-3xl font-semibold">Your agency at a glance.</h3>
                <p className="mt-2 text-sm leading-6 text-white/70">Live client, package and content information from your workspace.</p>
                <div className="mt-7 grid grid-cols-2 gap-3"><div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{clients.length}</p><p className="mt-1 text-[11px] text-white/65">Total clients</p></div><div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{totals.remaining}</p><p className="mt-1 text-[11px] text-white/65">Pending pieces</p></div></div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFE1] p-5 sm:flex-row sm:items-center sm:p-7">
                <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Workspace directory</p><h3 className="mt-1 font-display text-2xl font-semibold">Client Management</h3><p className="mt-1 text-xs text-[#98747D]">Live client records from your database.</p></div>
                <div className="relative w-full sm:w-64"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98747D]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, brand, email..." className="w-full rounded-xl border border-[#D9CDD1] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#963E50]" /></div>
              </div>
              <div className="flex flex-wrap gap-2 px-5 py-4 sm:px-7">
                {["All", ...Array.from(new Set(clients.map((c) => c.package).filter((p) => p !== "No package")))].map((filter) => <button key={filter} onClick={() => setActiveFilter(filter)} className={`rounded-full px-4 py-2 text-xs font-medium transition ${activeFilter === filter ? "bg-[#552632] text-white" : "border border-[#E1D6D9] bg-white text-[#70545D] hover:border-[#963E50]"}`}>{filter}</button>)}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]"><tr><th className="px-7 py-4 font-semibold">Client</th><th className="px-5 py-4 font-semibold">Package / Price</th><th className="px-5 py-4 font-semibold">Content Progress</th><th className="px-5 py-4 font-semibold">Timeline</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 font-semibold">Details</th></tr></thead>
                  <tbody className="divide-y divide-[#EAE1E3]">
                    {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#98747D]"><Loader2 className="mr-2 inline animate-spin" size={17} />Loading clients...</td></tr>}
                    {!loading && filteredClients.map((client) => {
                      const percent = client.total ? Math.round((client.completed / client.total) * 100) : 0;
                      return <tr key={client.id} className="transition hover:bg-[#F7F1F2]">
                        <td className="px-7 py-5"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A66A78] text-xs font-semibold text-white">{initials(client.name)}</div><div><p className="text-sm font-semibold">{client.name}</p><p className="mt-1 text-[11px] text-[#98747D]">{client.brand}</p><p className="mt-1 text-[10px] text-[#98747D]">{client.email}</p></div></div></td>
                        <td className="px-5 py-5"><span className="rounded-lg bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">{client.package}</span><p className="mt-2 text-xs font-semibold">{money(client.agreedPrice, client.currency)} / month</p>{client.agreedPrice < client.price && <p className="mt-1 text-[10px] text-[#98747D]">Standard: {money(client.price, client.currency)}</p>}</td>
                        <td className="px-5 py-5"><div className="w-36"><div className="mb-2 flex justify-between text-xs"><span className="font-semibold">{percent}%</span><span className="text-[#98747D]">{client.completed}/{client.total}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#E8DFE1]"><div className="h-full rounded-full bg-[#963E50]" style={{ width: `${percent}%` }} /></div><p className="mt-1 text-[10px] text-[#98747D]">{client.total - client.completed} remaining</p></div></td>
                        <td className="px-5 py-5"><p className="text-xs font-medium">{client.start}</p><p className="mt-1 text-[11px] text-[#98747D]">Till {client.expiry}</p></td>
                        <td className="px-5 py-5"><span className={`flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${client.status.toLowerCase() === "active" ? "bg-[#E7F0E8] text-[#416A4A]" : "bg-[#F0E1E3] text-[#702F40]"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{client.status}</span></td>
                        <td className="px-5 py-5"><button onClick={() => alert(`${client.name}\nEmail: ${client.email}\nPhone: ${client.phone || "Not set"}\nBusiness: ${client.brand}\nPackage: ${client.package}\nOriginal price: ${money(client.price, client.currency)}\nAgreed price: ${money(client.agreedPrice, client.currency)}\nDiscount: ${client.discountNote || "None"}\nNotes: ${client.notes || "None"}`)} className="rounded-lg border border-[#D9CDD1] bg-white px-3 py-2 text-xs font-medium text-[#552632] hover:bg-[#F0E1E3]">View Details</button></td>
                      </tr>;
                    })}
                    {!loading && filteredClients.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#98747D]">{error ? "Client data could not be loaded." : "No matching clients found. Add your first client to get started."}</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-[#E8DFE1] px-7 py-4 text-xs text-[#98747D]">Showing {filteredClients.length} of {clients.length} database clients</div>
            </section>

            <section>
              <div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Delivery overview</p><h3 className="mt-1 font-display text-2xl font-semibold">Content Breakdown</h3></div>
              <div className="grid gap-4 sm:grid-cols-3">
                <ContentCard title="Reels" icon={<Instagram size={20} />} completed={totals.reels[0]} total={totals.reels[1]} />
                <ContentCard title="Stories" icon={<MessageCircle size={20} />} completed={totals.stories[0]} total={totals.stories[1]} />
                <ContentCard title="Carousels" icon={<Images size={20} />} completed={totals.carousels[0]} total={totals.carousels[1]} />
              </div>
            </section>

            <footer className="flex flex-col justify-between gap-2 border-t border-[#D9CDD1] py-5 text-xs text-[#98747D] sm:flex-row"><p>© 2026 CollabConnect. All rights reserved.</p><p>Agency Management Workspace · Live Database</p></footer>
          </div>
        </main>
      </div>

      {showAddClient && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4">
          <div className="my-auto w-full min-w-0 max-w-xl overflow-x-hidden rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98747D]">Client onboarding</p><h3 className="mt-2 font-display text-3xl font-semibold text-[#552632]">Add New Client</h3><p className="mt-1 text-sm text-[#806B72]">Create a client record in your agency database.</p></div>
              <button type="button" onClick={() => setShowAddClient(false)} className="rounded-xl border border-[#E1D6D9] bg-white p-2 text-[#552632]" aria-label="Close add client form"><X size={19} /></button>
            </div>

            <form onSubmit={handleAddClient} className="w-full min-w-0 space-y-4">
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Client Name" value={newClient.name} required onChange={(value) => setNewClient({ ...newClient, name: value })} placeholder="Client's full name" />
                <FormField label="Business / Brand Name" value={newClient.business_name} onChange={(value) => setNewClient({ ...newClient, business_name: value })} placeholder="Brand name" />
                <FormField label="Email Address" value={newClient.email} required type="email" onChange={(value) => setNewClient({ ...newClient, email: value })} placeholder="client@example.com" />
                <FormField label="Phone Number" value={newClient.phone} onChange={(value) => setNewClient({ ...newClient, phone: value })} placeholder="Phone number" />
              </div>

              <div className="w-full min-w-0">
                <label className="mb-2 block text-xs font-semibold text-[#552632]">Market</label>
                <select value={newClient.market} onChange={(event) => handleMarketChange(event.target.value)} className="block w-full min-w-0 max-w-full box-border rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#963E50]">
                  <option value="IN">India (INR ₹)</option>
                  <option value="International">International (USD $)</option>
                </select>
              </div>

              <div className="w-full min-w-0">
                <label className="mb-2 block text-xs font-semibold text-[#552632]">Package</label>
                <select required value={newClient.package_id} onChange={(event) => handlePackageChange(event.target.value)} className="block w-full min-w-0 max-w-full box-border rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm text-[#321923] outline-none focus:border-[#963E50]">
                  <option value="">Select a package</option>
                  {availablePackages.map((item) => <option key={item.id} value={item.id}>{item.name} — {money(Number(item.price), item.currency)}</option>)}
                </select>
                {availablePackages.length === 0 && <p className="mt-1 text-xs text-[#98747D]">No packages found for this market.</p>}
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label={`Original Package Price (${newClient.currency})`} value={newClient.package_price} required type="number" onChange={(value) => setNewClient({ ...newClient, package_price: value })} placeholder="Original price" />
                <FormField label={`Agreed Monthly Price (${newClient.currency})`} value={newClient.agreed_price} required type="number" onChange={(value) => setNewClient({ ...newClient, agreed_price: value })} placeholder="Final agreed price" />
              </div>

              <FormField label="Discount / Special Pricing Note" value={newClient.discount_note} onChange={(value) => setNewClient({ ...newClient, discount_note: value })} placeholder="Example: Special discount – ₹4,500/month" />

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Service Start Date" value={newClient.start_date} type="date" onChange={(value) => setNewClient({ ...newClient, start_date: value })} />
                <FormField label="Service Expiry Date" value={newClient.expiry_date} type="date" onChange={(value) => setNewClient({ ...newClient, expiry_date: value })} />
              </div>

              <div className="w-full min-w-0">
                <label className="mb-2 block text-xs font-semibold text-[#552632]">Status</label>
                <select
                  value={newClient.status}
                  onChange={(event) =>
                    setNewClient({ ...newClient, status: event.target.value })
                  }
                  className="block w-full min-w-0 max-w-full box-border rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#963E50]"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="w-full min-w-0">
                <label className="mb-2 block text-xs font-semibold text-[#552632]">Additional Notes</label>
                <textarea value={newClient.notes} onChange={(event) => setNewClient({ ...newClient, notes: event.target.value })} rows={3} placeholder="Payment terms, onboarding details or other notes..." className="block w-full min-w-0 max-w-full box-border resize-y rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#963E50]" />
              </div>

              {formMessage && <p role="alert" className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">{formMessage}</p>}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowAddClient(false)} className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]">Cancel</button>
                <button type="submit" disabled={savingClient || availablePackages.length === 0} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  {savingClient && <Loader2 size={16} className="animate-spin" />}
                  {savingClient ? "Saving Client..." : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({
  label, value, onChange, placeholder, type = "text", required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="w-full min-w-0">
      <label className="mb-2 block text-xs font-semibold text-[#552632]">{label}</label>
      <input
        type={type}
        required={required}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? "0.01" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="block w-full min-w-0 max-w-full box-border appearance-none rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm text-[#321923] outline-none transition focus:border-[#963E50] focus:ring-2 focus:ring-[#963E50]/10"
      />
    </div>
  );
}

function StatCard({
  title, value, detail, icon, trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  trend: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-[#805E68]">{title}</p><div className="rounded-xl bg-[#F0E1E3] p-2 text-[#702F40]">{icon}</div></div>
      <p className="mt-4 break-words font-display text-2xl font-semibold text-[#552632] sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-[#98747D]">{detail}</p>
      <p className="mt-4 flex items-center gap-1 text-[10px] font-medium text-[#66836C]"><ArrowUpRight size={13} />{trend}</p>
    </div>
  );
}

function ContentCard({
  title, icon, completed, total,
}: {
  title: string;
  icon: ReactNode;
  completed: number;
  total: number;
}) {
  const percent = total ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm">
      <div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="rounded-xl bg-[#F0E1E3] p-3 text-[#702F40]">{icon}</div><h4 className="font-display text-xl font-semibold">{title}</h4></div><span className="text-sm font-semibold text-[#552632]">{percent}%</span></div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#E8DFE1]"><div className="h-full rounded-full bg-gradient-to-r from-[#552632] to-[#C78F91]" style={{ width: `${percent}%` }} /></div>
      <div className="mt-3 flex justify-between text-xs text-[#98747D]"><span>{completed} completed</span><span>{total - completed} pending</span></div>
    </div>
  );
}
