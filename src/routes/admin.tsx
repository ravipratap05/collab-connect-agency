import type { ReactNode, FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { getAdminSession } from "../lib/supabase/get-admin-session";
import { createClient as createSupabaseClient } from "../lib/supabase/client";
import {
  LayoutDashboard, Users, Package, CalendarDays, CreditCard,
  BarChart3, Search, Plus, ArrowUpRight,
  CheckCircle2, ChevronDown, Menu, X, Instagram,
  Clapperboard, MessageCircle, Activity, Sparkles,
  LogOut, Loader2, AlertCircle, RefreshCw, FileText,
    Pencil, Trash2, ExternalLink, KeyRound, ShieldAlert,
  Mail, Download, Eye, Receipt, Send,
  Wallet, TrendingUp, CalendarClock, History,
  Megaphone, Upload, MessageSquareText, Settings as SettingsIcon,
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

type ClientPackageRecord = {
  id: string;
  client_id: string;
  package_id: string | null;
  package_name: string;
  price: number;
  currency: string;
  reels_total: number;
  posts_total: number;
  stories_total: number;
  carousels_total: number;
  scope_of_work: string | null;
  description: string | null;
  billing_cycle: string | null;
  start_date: string | null;
  end_date: string | null;
  is_custom: boolean;
  created_at: string;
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
  title: string | null;
  content_type: string;
  status: string;
  due_date: string | null;
  completed_at: string | null;
  platform: string | null;
  caption: string | null;
  scheduled_at: string | null;
  published_at: string | null;
  content_url: string | null;
  thumbnail_url: string | null;
  internal_notes: string | null;
  updated_at?: string | null;
};

type PaymentRecord = {
  id: string;
  client_id: string;
  invoice_id: string | null;
  amount: number;
  status: string;
  payment_date: string | null;
  due_date: string | null;
  paid_at: string | null;
  payment_method: string | null;
  transaction_reference: string | null;
  currency: string | null;
  note: string | null;
};

type InvoiceRecord = {
  id: string;
  client_id: string;
  client_package_id: string | null;
  invoice_number: string;
  package_name: string;
  package_price: number;
  currency: string;
  billing_cycle: string;
  billing_period_start: string;
  billing_period_end: string;
  issue_date: string;
  due_date: string;
  status: "draft" | "pending" | "partially_paid" | "paid" | "cancelled";
  notes: string | null;
  email_status?: string;
  email_sent_at?: string | null;
  email_error?: string | null;
  created_at: string;
  updated_at: string;
};

type ExpenseRecord = {
  id: string;
  title: string;
  category: string;
  amount: number;
  currency: string;
  expense_date: string;
  is_recurring: boolean;
  recurring_frequency: string | null;
  vendor: string | null;
  notes: string | null;
  created_at: string;
};

type FollowupRecord = {
  id: string;
  client_id: string;
  title: string;
  followup_date: string;
  followup_type: string;
  status: string;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
};

type CommunicationRecord = {
  id: string;
  client_id: string;
  communication_type: string;
  subject: string | null;
  message: string;
  communication_date: string;
  created_at: string;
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

type ContentForm = {
  client_id: string;
  title: string;
  content_type: string;
  status: string;
  due_date: string;
  platform: string;
  caption: string;
  content_url: string;
  internal_notes: string;
};

const blankContent: ContentForm = {
  client_id: "",
  title: "",
  content_type: "reel",
  status: "pending",
  due_date: "",
  platform: "Instagram",
  caption: "",
  content_url: "",
  internal_notes: "",
};

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Clients", icon: Users },
  { label: "Packages", icon: Package },
  { label: "Content Management", icon: Clapperboard },
  
  { label: "Payments", icon: CreditCard },
  { label: "Business Reports", icon: BarChart3 },
  { label: "Client CRM", icon: CalendarClock },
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

const emptyAssignment = {
  client_id: "",
  package_type: "existing",
  package_id: "",
  package_name: "Custom Package",
  price: "",
  currency: "INR",
  reels_total: "0",
  posts_total: "0",
  stories_total: "0",
  carousels_total: "0",
  scope_of_work: "",
  description: "",
  billing_cycle: "monthly",
  start_date: "",
  end_date: "",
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
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "CL";
}

function money(value: number, currency = "INR") {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value || 0);
  } catch {
    return `${currency} ${Number(value || 0).toLocaleString("en-IN")}`;
  }
}

function getErrorMessage(err: unknown) {
  if (typeof err === "object" && err !== null) {
    const e = err as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    return [
      e.message,
      e.details,
      e.hint,
      e.code ? `Error code: ${e.code}` : "",
    ].filter(Boolean).join(" | ") || "Unknown database error.";
  }

  return String(err || "Unknown error.");
}


function parseOutreachCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const parse = (line: string) => {
    const out: string[] = []; let value = ""; let quoted = false;
    for (let i=0;i<line.length;i++) {
      const c=line[i];
      if (c === '"' && line[i+1] === '"' && quoted) { value+='"'; i++; }
      else if (c === '"') quoted=!quoted;
      else if (c === ',' && !quoted) { out.push(value.trim()); value=""; }
      else value+=c;
    }
    out.push(value.trim()); return out;
  };
  const headers=parse(lines[0]).map((x)=>x.trim());
  return lines.slice(1).map((line)=>Object.fromEntries(headers.map((h,i)=>[h,parse(line)[i] || ""])));
}

function AdminDashboard() {
  const navigate = useNavigate();
  const refreshingRef = useRef(false);

  const [clients, setClients] = useState<ClientView[]>([]);
  const [packages, setPackages] = useState<PackageRecord[]>([]);
  const [clientPackages, setClientPackages] = useState<ClientPackageRecord[]>([]);

  const [showAssignPackage, setShowAssignPackage] = useState(false);
  const [assigningPackage, setAssigningPackage] = useState(false);
  const [packageMessage, setPackageMessage] = useState("");
  const [assignment, setAssignment] = useState(emptyAssignment);

  const [content, setContent] = useState<ContentRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [followups, setFollowups] = useState<FollowupRecord[]>([]);
  const [communications, setCommunications] = useState<CommunicationRecord[]>([]);
  const [exchangeRate, setExchangeRate] = useState("0");
  const [expenseMessage, setExpenseMessage] = useState("");
  const [savingExpense, setSavingExpense] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [deletingExpenseId, setDeletingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState({
    title: "", category: "Software", amount: "", currency: "INR",
    expense_date: new Date().toISOString().slice(0, 10), is_recurring: false,
    recurring_frequency: "monthly", vendor: "", notes: "",
  });
  const [crmMessage, setCrmMessage] = useState("");
  const [savingFollowup, setSavingFollowup] = useState(false);
  const [savingCommunication, setSavingCommunication] = useState(false);
  const [followupForm, setFollowupForm] = useState({
    client_id: "", title: "", followup_date: new Date().toISOString().slice(0, 10),
    followup_type: "General", notes: "",
  });
  const [communicationForm, setCommunicationForm] = useState({
    client_id: "", communication_type: "whatsapp", subject: "", message: "",
    communication_date: new Date().toISOString().slice(0, 10),
  });

const [showCreateInvoice, setShowCreateInvoice] = useState(false);
const [savingInvoice, setSavingInvoice] = useState(false);
const [invoiceMessage, setInvoiceMessage] = useState("");
const [invoiceFilter, setInvoiceFilter] = useState("All");
const [invoiceSearch, setInvoiceSearch] = useState("");
const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);
const [deletingInvoiceId, setDeletingInvoiceId] = useState<string | null>(null);
  
const [showPaymentForm, setShowPaymentForm] = useState(false);
const [savingPayment, setSavingPayment] = useState(false);
  
const [sendingInvoiceEmail, setSendingInvoiceEmail] = useState(false);
const [emailMessage, setEmailMessage] = useState("");

const [paymentMessage, setPaymentMessage] = useState("");
const [paymentForm, setPaymentForm] = useState({
  amount: "",
  payment_method: "UPI",
  transaction_reference: "",
  payment_date: new Date().toISOString().slice(0, 10),
  note: "",
});


const [invoiceForm, setInvoiceForm] = useState({
  client_id: "",
  billing_period_start: "",
  billing_period_end: "",
  issue_date: new Date().toISOString().slice(0, 10),
  due_date: "",
  notes: "",
});

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeSection, setActiveSection] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [outreachOpen, setOutreachOpen] = useState(false);
  const [outreachTab, setOutreachTab] = useState("Overview");
  const [outreachImports, setOutreachImports] = useState<any[]>([]);
  const [outreachTemplates, setOutreachTemplates] = useState<any[]>([]);
  const [outreachCampaigns, setOutreachCampaigns] = useState<any[]>([]);
  const [outreachContacts, setOutreachContacts] = useState<any[]>([]);
  const [outreachRecipients, setOutreachRecipients] = useState<any[]>([]);
  const [outreachSettings, setOutreachSettings] = useState<any>({daily_limit:100,pause_on_warning:true,retry_failed_messages:false,max_retry_attempts:2});
  const [outreachMessage, setOutreachMessage] = useState("");
  const [outreachBusy, setOutreachBusy] = useState(false);
  const [outreachRows, setOutreachRows] = useState<Record<string,string>[]>([]);
  const [outreachSourceName, setOutreachSourceName] = useState("");
  const [outreachGoogleUrl, setOutreachGoogleUrl] = useState("");
  const [outreachConsent, setOutreachConsent] = useState(false);
  const [outreachTemplateForm, setOutreachTemplateForm] = useState({id:"",name:"",message:"",language:"en",category:"UTILITY",meta_template_name:""});
  const [outreachCampaignForm, setOutreachCampaignForm] = useState({name:"",template_id:"",import_id:"",daily_limit:"100"});

  const [loggingOut, setLoggingOut] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [showAddClient, setShowAddClient] = useState(false);
  const [savingClient, setSavingClient] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [newClient, setNewClient] = useState(emptyClient);

  const [selectedClient, setSelectedClient] = useState<ClientView | null>(null);
  const [showEditClient, setShowEditClient] = useState(false);
  const [savingEditClient, setSavingEditClient] = useState(false);
  const [editClientMessage, setEditClientMessage] = useState("");
  const [editClientForm, setEditClientForm] = useState({
    name: "", business_name: "", email: "", phone: "", package_name: "",
    package_price: "", agreed_price: "", currency: "INR", start_date: "",
    expiry_date: "", status: "active", discount_note: "", notes: "",
    reels_total: "0", stories_total: "0", posts_total: "0", carousels_total: "0",
  });
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showDeleteClient, setShowDeleteClient] = useState(false);
  const [deletingClient, setDeletingClient] = useState(false);

  const [contentForm, setContentForm] = useState<ContentForm>(blankContent);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  const [savingContent, setSavingContent] = useState(false);
  const [contentMessage, setContentMessage] = useState("");
  const [contentFilterClient, setContentFilterClient] = useState("All");
  const [deleteContentId, setDeleteContentId] = useState<string | null>(null);


  async function loadOutreachData() {
    const db=createSupabaseClient() as any;
    const [a,b,c,d,e,f]=await Promise.all([
      db.from("outreach_imports").select("*").order("created_at",{ascending:false}),
      db.from("outreach_templates").select("*").order("created_at",{ascending:false}),
      db.from("outreach_campaigns").select("*").order("created_at",{ascending:false}),
      db.from("outreach_contacts").select("*").order("created_at",{ascending:false}),
      db.from("outreach_campaign_recipients").select("*").order("created_at",{ascending:false}).limit(2000),
      db.from("outreach_settings").select("*").eq("id",1).maybeSingle()
    ]);
    const err=a.error||b.error||c.error||d.error||e.error||f.error; if(err) throw err;
    setOutreachImports(a.data||[]); setOutreachTemplates(b.data||[]); setOutreachCampaigns(c.data||[]);
    setOutreachContacts(d.data||[]); setOutreachRecipients(e.data||[]); if(f.data) setOutreachSettings(f.data);
  }
  useEffect(()=>{ if(activeSection==="Outreach Manager") loadOutreachData().catch(e=>setOutreachMessage(getErrorMessage(e))); },[activeSection]);

  async function importOutreach(rows: Record<string,string>[], sourceType="csv", sourceName="CSV import") {
    if(!rows.length) {setOutreachMessage("No rows to import.");return;}
    if(!outreachConsent) {setOutreachMessage("Confirm that every contact has explicitly opted in to WhatsApp messages.");return;}
    setOutreachBusy(true);setOutreachMessage("");
    try {
      const db=createSupabaseClient() as any;
      const {data,error}=await db.functions.invoke("outreach-import-contacts",{body:{sourceType,sourceName,rows,consentConfirmed:true}});
      if(error) throw error; if(data?.success===false) throw new Error(data.error||"Import failed");
      setOutreachMessage("Import processed. Refreshing database records."); setOutreachRows([]);setOutreachConsent(false);await loadOutreachData();
    } catch(e) {setOutreachMessage(getErrorMessage(e));} finally {setOutreachBusy(false);}
  }
  async function loadGoogleOutreachSheet() {
    setOutreachBusy(true);setOutreachMessage("");
    try {
      const id=outreachGoogleUrl.match(/\/spreadsheets\/d\/([\w-]+)/)?.[1]; if(!id) throw new Error("Enter a valid Google Sheets URL.");
      const gid=outreachGoogleUrl.match(/[?&]gid=(\d+)/)?.[1]||"0";
      const res=await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`);
      if(!res.ok) throw new Error("Sheet must be shared as Anyone with the link — Viewer, or published as CSV.");
      const rows=parseOutreachCsv(await res.text()); if(!rows.length) throw new Error("No rows found.");
      setOutreachRows(rows);setOutreachSourceName(`Google Sheet ${id}`);setOutreachMessage(`${rows.length} rows loaded. Preview and confirm consent.`);
    } catch(e) {setOutreachMessage(getErrorMessage(e));} finally {setOutreachBusy(false);}
  }
  async function saveOutreachTemplate(event: FormEvent) {
    event.preventDefault();setOutreachBusy(true);
    try {
      const db=createSupabaseClient() as any;
      const payload={name:outreachTemplateForm.name.trim(),message:outreachTemplateForm.message.trim(),language:outreachTemplateForm.language,category:outreachTemplateForm.category,meta_template_name:outreachTemplateForm.meta_template_name||null,is_active:true};
      if(!payload.name||!payload.message) throw new Error("Template name and message are required.");
      const result=outreachTemplateForm.id?await db.from("outreach_templates").update(payload).eq("id",outreachTemplateForm.id):await db.from("outreach_templates").insert(payload);
      if(result.error) throw result.error;
      setOutreachTemplateForm({id:"",name:"",message:"",language:"en",category:"UTILITY",meta_template_name:""});setOutreachMessage("Template saved.");await loadOutreachData();
    } catch(e) {setOutreachMessage(getErrorMessage(e));} finally {setOutreachBusy(false);}
  }
  async function createOutreachCampaign(event: FormEvent) {
    event.preventDefault();setOutreachBusy(true);
    try {
      const db=createSupabaseClient() as any;
      const imp=outreachImports.find(x=>x.id===outreachCampaignForm.import_id),tpl=outreachTemplates.find(x=>x.id===outreachCampaignForm.template_id);
      if(!imp||!tpl) throw new Error("Select an import and template.");
      const {data:campaign,error}=await db.from("outreach_campaigns").insert({name:outreachCampaignForm.name,template_id:tpl.id,selected_import_ids:[imp.id],message_snapshot:tpl.message,template_snapshot:tpl,daily_limit:Number(outreachCampaignForm.daily_limit)||100,approval_status:"pending",status:"draft",sheet_locked:false}).select().single();
      if(error) throw error;
      const {data:rows,error:rowError}=await db.from("outreach_import_rows").select("contact_id,import_id").eq("import_id",imp.id).eq("row_status","eligible");
      if(rowError) throw rowError;
      const unique=Array.from(new Map((rows||[]).filter((x:any)=>x.contact_id).map((x:any)=>[x.contact_id,x])).values()) as any[];
      if(unique.length) {
        const contactIds=unique.map((x:any)=>x.contact_id);
        const {data:contacts,error:contactError}=await db.from("outreach_contacts").select("id,name").in("id",contactIds);
        if(contactError) throw contactError;
        const contactMap=new Map((contacts||[]).map((contact:any)=>[contact.id,contact]));
        const recipientPayload=unique.map((x:any)=>{
          const contact=contactMap.get(x.contact_id);
          if(!contact) throw new Error("A contact linked to this import could not be found.");
          const personalizedMessage=String(tpl.message||"").replace(/\{\{\s*name\s*\}\}/gi,String(contact.name||"there"));
          return {campaign_id:campaign.id,contact_id:x.contact_id,import_id:x.import_id,status:"pending",personalized_message:personalizedMessage};
        });
        const {error:e}=await db.from("outreach_campaign_recipients").insert(recipientPayload);
        if(e) throw e;
      }
      const {error:e}=await db.from("outreach_campaigns").update({total_recipients:unique.length,eligible_count:unique.length,remaining_count:unique.length}).eq("id",campaign.id);if(e) throw e;
      setOutreachCampaignForm({name:"",template_id:"",import_id:"",daily_limit:"100"});setOutreachMessage(`Draft created with ${unique.length} eligible contacts. Approve only after checking consent and Meta template status.`);await loadOutreachData();
    } catch(e) {setOutreachMessage(getErrorMessage(e));} finally {setOutreachBusy(false);}
  }
  async function updateOutreachCampaign(id:string,updates:Record<string,unknown>) {
    const db=createSupabaseClient() as any;const {error}=await db.from("outreach_campaigns").update(updates).eq("id",id);
    if(error) setOutreachMessage(getErrorMessage(error)); else {setOutreachMessage("Campaign updated.");await loadOutreachData();}
  }
  async function saveOutreachSettings(event: FormEvent) {
    event.preventDefault();setOutreachBusy(true);
    try {const db=createSupabaseClient() as any;const {error}=await db.from("outreach_settings").upsert({id:1,daily_limit:Number(outreachSettings.daily_limit)||100,pause_on_warning:!!outreachSettings.pause_on_warning,retry_failed_messages:!!outreachSettings.retry_failed_messages,max_retry_attempts:Number(outreachSettings.max_retry_attempts)||2});if(error)throw error;setOutreachMessage("Settings saved.");await loadOutreachData();}
    catch(e){setOutreachMessage(getErrorMessage(e));}finally{setOutreachBusy(false);}
  }

  const availablePackages = packages.filter((item) => {
    const market = String(item.market || "").trim().toLowerCase();

    return newClient.market === "IN"
      ? market === "in" || market === "india"
      : market === "international";
  });

  async function loadDashboard() {
    if (refreshingRef.current) return;

    refreshingRef.current = true;
    setLoading(true);
    setRefreshing(true);
    setError("");

    try {
      const supabase = createSupabaseClient() as any;

      const [cr, pr, ir, payr, cpr, invr, exr, fur, comr] = await Promise.all([
        supabase.from("clients").select(
          "id,name,email,phone,package_id,start_date,expiry_date,status,business_name,notes,package_price,agreed_price,currency,discount_note"
        ).order("created_at", { ascending: false }),

        supabase.from("packages").select(
          "id,name,price,reels_total,stories_total,carousels_total,posts_total,market,currency"
        ),

        supabase.from("content_items").select(
          "id,client_id,title,content_type,status,due_date,completed_at,platform,caption,scheduled_at,published_at,content_url,thumbnail_url,internal_notes,updated_at"
        ).order("created_at", { ascending: false }),

        supabase.from("payments").select(
  "id,client_id,invoice_id,amount,status,payment_date,due_date,paid_at,payment_method,transaction_reference,currency,note"
),
        supabase.from("client_packages").select("*")
          .order("created_at", { ascending: false }),
        supabase.from("invoices").select("*")
  .order("created_at", { ascending: false }),
        supabase.from("agency_expenses").select("*").order("expense_date", { ascending: false }),
        supabase.from("client_followups").select("*").order("followup_date", { ascending: true }),
        supabase.from("client_communications").select("*").order("communication_date", { ascending: false }),
      ]);

      const firstError = cr.error || pr.error || ir.error || payr.error || cpr.error || invr.error || exr.error || fur.error || comr.error;
      if (firstError) throw firstError;

      const clientRows = (cr.data ?? []) as ClientRecord[];
      const packageRows = (pr.data ?? []) as PackageRecord[];
      const contentRows = (ir.data ?? []) as ContentRecord[];
      const paymentRows = (payr.data ?? []) as PaymentRecord[];
      const clientPackageRows = (cpr.data ?? []) as ClientPackageRecord[];
      const invoiceRows = (invr.data ?? []) as InvoiceRecord[];
      const expenseRows = (exr.data ?? []) as ExpenseRecord[];
      const followupRows = (fur.data ?? []) as FollowupRecord[];
      const communicationRows = (comr.data ?? []) as CommunicationRecord[];

      setClientPackages(clientPackageRows);
      setExpenses(expenseRows);
      setFollowups(followupRows);
      setCommunications(communicationRows);

      const packageMap = new Map(packageRows.map((p) => [p.id, p]));
      const latestPackageByClient = new Map<string, ClientPackageRecord>();

      clientPackageRows.forEach((item) => {
        if (!latestPackageByClient.has(item.client_id)) {
          latestPackageByClient.set(item.client_id, item);
        }
      });

      const byClient = new Map<string, ContentRecord[]>();

      contentRows.forEach((item) => {
        const list = byClient.get(item.client_id) ?? [];
        list.push(item);
        byClient.set(item.client_id, list);
      });

      const mapped: ClientView[] = clientRows.map((c) => {
        const snapshot = latestPackageByClient.get(c.id);
        const catalogPackage = c.package_id
          ? packageMap.get(c.package_id)
          : undefined;

        const pkg = snapshot
          ? {
              id: snapshot.package_id || "",
              name: snapshot.package_name,
              price: snapshot.price,
              currency: snapshot.currency,
              reels_total: snapshot.reels_total,
              stories_total: snapshot.stories_total,
              posts_total: snapshot.posts_total,
              carousels_total: snapshot.carousels_total,
            }
          : catalogPackage;

        // Client-specific content records.
        const items = byClient.get(c.id) ?? [];

        const countType = (type: string, packageTotal: number) => {
          const matching = items.filter(
            (i) => i.content_type?.toLowerCase() === type
          );

          return [
            matching.filter(
              (i) => i.status?.toLowerCase() === "completed"
            ).length,
            Number(packageTotal || 0),
          ] as [number, number];
        };

        const packageTotal = pkg
          ? Number(pkg.reels_total || 0) +
            Number(pkg.stories_total || 0) +
            Number(pkg.carousels_total || 0) +
            Number(pkg.posts_total || 0)
          : 0;

        return {
          id: c.id,
          name: c.name,
          email: c.email,
          brand: c.business_name || "Business not specified",
          phone: c.phone || "",
          package: pkg?.name || "No package",
          packageId: snapshot?.package_id || c.package_id || (snapshot ? snapshot.id : ""),
          price: Number(c.package_price ?? pkg?.price ?? 0),
          agreedPrice: Number(c.agreed_price ?? snapshot?.price ?? c.package_price ?? pkg?.price ?? 0),
          currency: c.currency || pkg?.currency || "INR",
          start: formatDate(c.start_date || snapshot?.start_date || null),
          expiry: formatDate(c.expiry_date || snapshot?.end_date || null),
          status: c.status || "Pending",
          total: packageTotal,
          completed: items.filter(
            (i) => i.status?.toLowerCase() === "completed"
          ).length,
          reels: countType("reel", Number(pkg?.reels_total || 0)),
          stories: countType("story", Number(pkg?.stories_total || 0)),
          carousels: countType("carousel", Number(pkg?.carousels_total || 0)),
          posts: countType("post", Number(pkg?.posts_total || 0)),
          notes: c.notes || "",
          discountNote: c.discount_note || "",
        };
      });

      setClients(mapped);
      setPackages(packageRows);
      setContent(contentRows);
      setPayments(paymentRows);
      setInvoices(invoiceRows);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(getErrorMessage(err));
    } finally {
      refreshingRef.current = false;
      setLoading(false);
      setRefreshing(false);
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
    const selected = availablePackages.find((p) => p.id === packageId);

    setNewClient((prev) => ({
      ...prev,
      package_id: packageId,
      package_price: selected ? String(selected.price) : "",
      agreed_price: selected ? String(selected.price) : "",
      currency: selected?.currency || prev.currency,
    }));
  }

  const handleAssignmentPackageChange = (packageId: string) => {
    const selectedPackage = packages.find((pkg) => pkg.id === packageId);

    if (!selectedPackage) {
      setAssignment((prev) => ({
        ...prev,
        package_id: "",
        package_name: "",
        price: "",
        reels_total: "0",
        posts_total: "0",
        stories_total: "0",
        carousels_total: "0",
        description: "",
        scope_of_work: "",
      }));
      return;
    }

    setAssignment((prev) => ({
      ...prev,
      package_id: selectedPackage.id,
      package_name: selectedPackage.name,
      price: String(selectedPackage.price ?? 0),
      currency: selectedPackage.currency || "INR",
      reels_total: String(selectedPackage.reels_total ?? 0),
      posts_total: String(selectedPackage.posts_total ?? 0),
      stories_total: String(selectedPackage.stories_total ?? 0),
      carousels_total: String(selectedPackage.carousels_total ?? 0),
      description: "",
      scope_of_work: "",
    }));
  };

  const saveClientPackageAssignment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setPackageMessage("");

    if (!assignment.client_id) {
      setPackageMessage("Please select a client.");
      return;
    }

    const isExistingPackage = assignment.package_type === "existing";
    const selectedPackage = isExistingPackage
      ? packages.find((pkg) => pkg.id === assignment.package_id)
      : null;

    if (isExistingPackage && !selectedPackage) {
      setPackageMessage("Please select a valid package.");
      return;
    }

    if (!assignment.package_name.trim()) {
      setPackageMessage("Package name is required.");
      return;
    }

    const agreedPrice = Number(assignment.price);

    if (assignment.price === "" || !Number.isFinite(agreedPrice) || agreedPrice < 0) {
      setPackageMessage("Please enter a valid package price.");
      return;
    }

    const reels = Number(assignment.reels_total);
    const posts = Number(assignment.posts_total);
    const stories = Number(assignment.stories_total);
    const carousels = Number(assignment.carousels_total);

    if (
      [reels, posts, stories, carousels].some(
        (value) => !Number.isInteger(value) || value < 0
      )
    ) {
      setPackageMessage("Deliverables must be valid non-negative numbers.");
      return;
    }

    if (
      assignment.start_date &&
      assignment.end_date &&
      assignment.end_date < assignment.start_date
    ) {
      setPackageMessage("End date cannot be before start date.");
      return;
    }

    const selectedClient = clients.find(
      (client) => client.id === assignment.client_id
    );

    if (!selectedClient) {
      setPackageMessage("Selected client was not found.");
      return;
    }

    const originalPrice = selectedPackage
      ? Number(selectedPackage.price ?? 0)
      : agreedPrice;

    const packagePayload = {
      client_id: assignment.client_id,
      package_id: selectedPackage?.id ?? null,
      package_name: assignment.package_name.trim(),
      price: agreedPrice,
      currency: assignment.currency,
      reels_total: reels,
      posts_total: posts,
      stories_total: stories,
      carousels_total: carousels,
      scope_of_work: assignment.scope_of_work.trim() || null,
      description: assignment.description.trim() || null,
      billing_cycle: assignment.billing_cycle || "monthly",
      start_date: assignment.start_date || null,
      end_date: assignment.end_date || null,
      is_custom: !isExistingPackage,
    };

    setAssigningPackage(true);
    let insertedPackageId: string | null = null;

    try {
      const supabase = createSupabaseClient() as any;

      const { data: savedPackage, error: packageError } = await supabase
        .from("client_packages")
        .insert(packagePayload)
        .select("id")
        .single();

      if (packageError) throw packageError;
      insertedPackageId = savedPackage.id;

      const { error: clientError } = await supabase
        .from("clients")
        .update({
          package_id: selectedPackage?.id ?? null,
          package_price: originalPrice,
          agreed_price: agreedPrice,
          currency: assignment.currency,
          start_date: assignment.start_date || null,
          expiry_date: assignment.end_date || null,
        })
        .eq("id", assignment.client_id);

      if (clientError) {
        const { error: rollbackError } = await supabase
          .from("client_packages")
          .delete()
          .eq("id", insertedPackageId);

        if (rollbackError) {
          console.error("Package rollback error:", rollbackError);
        }
        throw clientError;
      }

      await loadDashboard();
      setShowAssignPackage(false);
      setPackageMessage("");
      setAssignment(emptyAssignment);
    } catch (error: any) {
      console.error("Package assignment error:", error);
      setPackageMessage(
        error?.message || "Unable to assign package. Please try again."
      );
    } finally {
      setAssigningPackage(false);
    }
  };

  async function handleAddClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormMessage("");

    if (!newClient.name.trim()) {
      return setFormMessage("Please enter the client's name.");
    }

    if (!newClient.email.trim()) {
      return setFormMessage("Please enter the client's email address.");
    }

    const selected = packages.find((p) => p.id === newClient.package_id);

    if (!selected) {
      return setFormMessage("Please select a valid package.");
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
      return setFormMessage("Please enter valid package and agreed prices.");
    }

    if (
      newClient.start_date &&
      newClient.expiry_date &&
      newClient.expiry_date < newClient.start_date
    ) {
      return setFormMessage("Expiry date cannot be earlier than start date.");
    }

    setSavingClient(true);

    try {
      const supabase = createSupabaseClient() as any;

      const payload = {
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

      const { data, error } = await supabase
        .from("clients")
        .insert(payload)
        .select("id")
        .single();

      if (error) throw error;
      if (!data?.id) throw new Error("Client was not returned after saving.");

      const { error: snapshotError } = await supabase
        .from("client_packages")
        .insert({
          client_id: data.id,
          package_id: selected.id,
          package_name: selected.name,
          price: agreedPrice,
          currency: newClient.currency,
          reels_total: Number(selected.reels_total || 0),
          posts_total: Number(selected.posts_total || 0),
          stories_total: Number(selected.stories_total || 0),
          carousels_total: Number(selected.carousels_total || 0),
          scope_of_work: null,
          description: null,
          billing_cycle: "monthly",
          start_date: newClient.start_date || null,
          end_date: newClient.expiry_date || null,
          is_custom: false,
        });

      if (snapshotError) {
        const { error: rollbackError } = await supabase
          .from("clients")
          .delete()
          .eq("id", data.id);

        if (rollbackError) {
          console.error("Client rollback error:", rollbackError);
        }
        throw snapshotError;
      }

      setNewClient(emptyClient);
      setShowAddClient(false);
      setFormMessage("");
      await loadDashboard();
    } catch (err) {
      console.error("Add client error:", err);
      setFormMessage(getErrorMessage(err));
    } finally {
      setSavingClient(false);
    }
  }

  async function saveExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingExpense) return;
    const amount = Number(expenseForm.amount);
    if (!expenseForm.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      setExpenseMessage("Enter an expense title and a valid amount greater than zero.");
      return;
    }
    setSavingExpense(true);
    setExpenseMessage("");
    try {
      const supabase = createSupabaseClient() as any;
      const payload = {
        title: expenseForm.title.trim(), category: expenseForm.category,
        amount, currency: expenseForm.currency, expense_date: expenseForm.expense_date,
        is_recurring: expenseForm.is_recurring,
        recurring_frequency: expenseForm.is_recurring ? expenseForm.recurring_frequency : null,
        vendor: expenseForm.vendor.trim() || null, notes: expenseForm.notes.trim() || null,
      };
      const result = editingExpenseId
        ? await supabase.from("agency_expenses").update(payload).eq("id", editingExpenseId)
        : await supabase.from("agency_expenses").insert(payload);
      if (result.error) throw result.error;
      setExpenseForm({ title: "", category: "Software", amount: "", currency: "INR", expense_date: new Date().toISOString().slice(0, 10), is_recurring: false, recurring_frequency: "monthly", vendor: "", notes: "" });
      setExpenseMessage(editingExpenseId ? "Expense updated successfully." : "Expense saved successfully.");
      setEditingExpenseId(null);
      await loadDashboard();
    } catch (err) {
      setExpenseMessage(getErrorMessage(err));
    } finally {
      setSavingExpense(false);
    }
  }

  function startEditExpense(exp: ExpenseRecord) {
    setEditingExpenseId(exp.id);
    setExpenseForm({
      title: exp.title, category: exp.category, amount: String(exp.amount),
      currency: exp.currency, expense_date: exp.expense_date,
      is_recurring: exp.is_recurring, recurring_frequency: exp.recurring_frequency || "monthly",
      vendor: exp.vendor || "", notes: exp.notes || "",
    });
    setExpenseMessage("Editing expense. Update the fields and save your changes.");
  }

  function cancelEditExpense() {
    setEditingExpenseId(null);
    setExpenseForm({ title: "", category: "Software", amount: "", currency: "INR", expense_date: new Date().toISOString().slice(0, 10), is_recurring: false, recurring_frequency: "monthly", vendor: "", notes: "" });
    setExpenseMessage("");
  }

  async function deleteExpense(exp: ExpenseRecord) {
    const confirmed = window.confirm(`Delete expense "${exp.title}" (${money(Number(exp.amount), exp.currency)})? This cannot be undone.`);
    if (!confirmed || deletingExpenseId) return;
    setDeletingExpenseId(exp.id);
    setExpenseMessage("");
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase.from("agency_expenses").delete().eq("id", exp.id);
      if (error) throw error;
      if (editingExpenseId === exp.id) cancelEditExpense();
      setExpenseMessage("Expense deleted successfully.");
      await loadDashboard();
    } catch (err) {
      setExpenseMessage(getErrorMessage(err));
    } finally {
      setDeletingExpenseId(null);
    }
  }

  async function saveFollowup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingFollowup) return;
    if (!followupForm.client_id || !followupForm.title.trim() || !followupForm.followup_date) {
      setCrmMessage("Select a client and enter a follow-up title and date.");
      return;
    }
    setSavingFollowup(true);
    setCrmMessage("");
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase.from("client_followups").insert({
        client_id: followupForm.client_id, title: followupForm.title.trim(),
        followup_date: followupForm.followup_date, followup_type: followupForm.followup_type,
        status: "pending", notes: followupForm.notes.trim() || null,
      });
      if (error) throw error;
      setFollowupForm({ client_id: "", title: "", followup_date: new Date().toISOString().slice(0, 10), followup_type: "General", notes: "" });
      setCrmMessage("Follow-up added successfully.");
      await loadDashboard();
    } catch (err) {
      setCrmMessage(getErrorMessage(err));
    } finally {
      setSavingFollowup(false);
    }
  }

  async function saveCommunication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingCommunication) return;
    if (!communicationForm.client_id || !communicationForm.message.trim()) {
      setCrmMessage("Select a client and enter a communication note.");
      return;
    }
    setSavingCommunication(true);
    setCrmMessage("");
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase.from("client_communications").insert({
        client_id: communicationForm.client_id,
        communication_type: communicationForm.communication_type,
        subject: communicationForm.subject.trim() || null,
        message: communicationForm.message.trim(),
        communication_date: communicationForm.communication_date,
      });
      if (error) throw error;
      setCommunicationForm({ client_id: "", communication_type: "whatsapp", subject: "", message: "", communication_date: new Date().toISOString().slice(0, 10) });
      setCrmMessage("Communication logged successfully.");
      await loadDashboard();
    } catch (err) {
      setCrmMessage(getErrorMessage(err));
    } finally {
      setSavingCommunication(false);
    }
  }

  async function completeFollowup(item: FollowupRecord) {
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase.from("client_followups").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", item.id);
      if (error) throw error;
      await loadDashboard();
    } catch (err) {
      setCrmMessage(getErrorMessage(err));
    }
  }

  function exportCsv(filename: string, rows: (string | number)[][]) {
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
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

  function resetContentForm() {
    setContentForm({
      ...blankContent,
      client_id: clients[0]?.id || "",
    });
    setEditingContentId(null);
    setContentMessage("");
  }

  function startEditContent(item: ContentRecord) {
    setEditingContentId(item.id);
    setContentForm({
      client_id: item.client_id,
      title: item.title || "",
      content_type: item.content_type,
      status: item.status,
      due_date: item.due_date || "",
      platform: item.platform || "Instagram",
      caption: item.caption || "",
      content_url: item.content_url || "",
      internal_notes: item.internal_notes || "",
    });
    setContentMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContentMessage("");

    if (!contentForm.client_id) {
      return setContentMessage("Please select a client.");
    }
    if (!contentForm.title.trim()) {
      return setContentMessage("Please enter a content title.");
    }

    const wasEditing = Boolean(editingContentId);
    setSavingContent(true);

    try {
      const supabase = createSupabaseClient() as any;
      const now = new Date().toISOString();
      const isPublished = contentForm.status === "completed";

      const payload = {
        client_id: contentForm.client_id,
        title: contentForm.title.trim(),
        content_type: contentForm.content_type,
        status: contentForm.status,
        due_date: contentForm.due_date || null,
        platform: contentForm.platform || null,
        caption: contentForm.caption.trim() || null,
        content_url: contentForm.content_url.trim() || null,
        internal_notes: contentForm.internal_notes.trim() || null,
        completed_at: isPublished ? now : null,
        published_at: isPublished ? now : null,
        updated_at: now,
      };

      const result = wasEditing
        ? await supabase.from("content_items").update(payload).eq("id", editingContentId)
        : await supabase.from("content_items").insert(payload);

      if (result.error) throw result.error;

      resetContentForm();
      await loadDashboard();
      setContentMessage(
        wasEditing
          ? "Deliverable updated successfully."
          : "Deliverable added successfully."
      );
    } catch (err) {
      console.error("Save content error:", err);
      setContentMessage(getErrorMessage(err));
    } finally {
      setSavingContent(false);
    }
  }

  async function updateContentStatus(item: ContentRecord, status: string) {
    try {
      const supabase = createSupabaseClient() as any;
      const published = status === "completed";
      const now = new Date().toISOString();

      const { error } = await supabase
        .from("content_items")
        .update({
          status,
          completed_at: published ? now : null,
          published_at: published ? now : null,
          updated_at: now,
        })
        .eq("id", item.id);

      if (error) throw error;
      await loadDashboard();
    } catch (err) {
      setContentMessage(getErrorMessage(err));
    }
  }

  async function deleteContent(id: string) {
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase
        .from("content_items")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setDeleteContentId(null);
      await loadDashboard();
    } catch (err) {
      setContentMessage(getErrorMessage(err));
    }
  }

  function openEditClient() {
    if (!selectedClient) return;
    const snapshot = clientPackages.find((item) => item.client_id === selectedClient.id);
    setEditClientForm({
      name: selectedClient.name,
      business_name: selectedClient.brand === "Business not specified" ? "" : selectedClient.brand,
      email: selectedClient.email,
      phone: selectedClient.phone,
      package_name: snapshot?.package_name || selectedClient.package,
      package_price: String(selectedClient.price || 0),
      agreed_price: String(selectedClient.agreedPrice || 0),
      currency: selectedClient.currency || "INR",
      start_date: snapshot?.start_date || "",
      expiry_date: snapshot?.end_date || "",
      status: selectedClient.status.toLowerCase(),
      discount_note: selectedClient.discountNote,
      notes: selectedClient.notes,
      reels_total: String(selectedClient.reels[1]),
      stories_total: String(selectedClient.stories[1]),
      posts_total: String(selectedClient.posts[1]),
      carousels_total: String(selectedClient.carousels[1]),
    });
    setEditClientMessage("");
    setShowEditClient(true);
  }

  async function saveClientDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedClient || savingEditClient) return;
    const totals = [editClientForm.reels_total, editClientForm.stories_total, editClientForm.posts_total, editClientForm.carousels_total].map(Number);
    const prices = [editClientForm.package_price, editClientForm.agreed_price].map(Number);
    if (!editClientForm.name.trim() || !editClientForm.email.trim()) {
      setEditClientMessage("Client name and email are required."); return;
    }
    if (totals.some((n) => !Number.isInteger(n) || n < 0) || prices.some((n) => !Number.isFinite(n) || n < 0)) {
      setEditClientMessage("Please enter valid non-negative prices and deliverable totals."); return;
    }
    if (editClientForm.start_date && editClientForm.expiry_date && editClientForm.expiry_date < editClientForm.start_date) {
      setEditClientMessage("Expiry date cannot be before start date."); return;
    }
    setSavingEditClient(true);
    setEditClientMessage("");
    try {
      const supabase = createSupabaseClient() as any;
      const clientPayload = {
        name: editClientForm.name.trim(),
        business_name: editClientForm.business_name.trim() || null,
        email: editClientForm.email.trim(),
        phone: editClientForm.phone.trim() || null,
        package_price: prices[0],
        agreed_price: prices[1],
        currency: editClientForm.currency,
        start_date: editClientForm.start_date || null,
        expiry_date: editClientForm.expiry_date || null,
        status: editClientForm.status,
        discount_note: editClientForm.discount_note.trim() || null,
        notes: editClientForm.notes.trim() || null,
      };
      const { error: clientError } = await supabase.from("clients").update(clientPayload).eq("id", selectedClient.id);
      if (clientError) throw clientError;

      const snapshot = clientPackages.find(
  (item) => item.client_id === selectedClient.id
);

const packagePayload = {
  client_id: selectedClient.id,
  package_id: snapshot?.package_id ?? (selectedClient.packageId || null),
  package_name: editClientForm.package_name.trim() || snapshot?.package_name || selectedClient.package,
  price: prices[1],
  currency: editClientForm.currency,
  reels_total: totals[0],
  stories_total: totals[1],
  posts_total: totals[2],
  carousels_total: totals[3],
  scope_of_work: snapshot?.scope_of_work ?? null,
  description: snapshot?.description ?? null,
  billing_cycle: snapshot?.billing_cycle || "monthly",
  start_date: editClientForm.start_date || null,
  end_date: editClientForm.expiry_date || null,
  is_custom: snapshot?.is_custom ?? true,
};

const { error: packageError } = await supabase
  .from("client_packages")
  .insert(packagePayload);

if (packageError) throw packageError;
      await loadDashboard();
      setSelectedClient({
        ...selectedClient,
        name: clientPayload.name, brand: clientPayload.business_name || "Business not specified",
        email: clientPayload.email, phone: clientPayload.phone || "",
        package: editClientForm.package_name.trim() || selectedClient.package,
        price: prices[0], agreedPrice: prices[1], currency: editClientForm.currency,
        start: formatDate(clientPayload.start_date), expiry: formatDate(clientPayload.expiry_date),
        status: editClientForm.status, discountNote: clientPayload.discount_note || "", notes: clientPayload.notes || "",
        total: totals.reduce((a, b) => a + b, 0),
        reels: [selectedClient.reels[0], totals[0]], stories: [selectedClient.stories[0], totals[1]],
        posts: [selectedClient.posts[0], totals[2]], carousels: [selectedClient.carousels[0], totals[3]],
      });
      setShowEditClient(false);
      setEditClientMessage("");
    } catch (err) {
      setEditClientMessage(getErrorMessage(err));
    } finally {
      setSavingEditClient(false);
    }
  }


  const createInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingInvoice) return;

    setSavingInvoice(true);
    setInvoiceMessage("");

    try {
      if (!invoiceForm.client_id) {
        throw new Error("Please select a client.");
      }

      const client = clients.find(
        (item) => item.id === invoiceForm.client_id
      );

      if (!client) throw new Error("Client not found.");

      if (
        !invoiceForm.billing_period_start ||
        !invoiceForm.billing_period_end ||
        !invoiceForm.due_date
      ) {
        throw new Error("Please complete all billing dates.");
      }

      if (
        invoiceForm.billing_period_end <
        invoiceForm.billing_period_start
      ) {
        throw new Error("Billing period end cannot be before start date.");
      }

      const snapshot = clientPackages.find(
        (item) => item.client_id === client.id
      );

      const packageName = snapshot?.package_name || client.package;
      const packagePrice = Number(
        snapshot?.price ?? client.agreedPrice
      );
      const currency = snapshot?.currency || client.currency || "INR";

      if (!Number.isFinite(packagePrice) || packagePrice < 0) {
        throw new Error("Invalid package price.");
      }

      const supabase = createSupabaseClient() as any;

      const invoiceNumber =
        `CC-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

      const { data, error } = await supabase
        .from("invoices")
        .insert({
          client_id: client.id,
          client_package_id: snapshot?.id ?? null,
          invoice_number: invoiceNumber,
          package_name: packageName,
          package_price: packagePrice,
          currency,
          billing_cycle: snapshot?.billing_cycle || "monthly",
          billing_period_start: invoiceForm.billing_period_start,
          billing_period_end: invoiceForm.billing_period_end,
          issue_date: invoiceForm.issue_date,
          due_date: invoiceForm.due_date,
          status: "pending",
          notes: invoiceForm.notes.trim() || null,
        })
        .select("*")
        .single();

      if (error) throw error;

      setInvoices((prev) => [data as InvoiceRecord, ...prev]);
      setInvoiceMessage("Invoice created successfully.");
      setInvoiceForm({
        client_id: "",
        billing_period_start: "",
        billing_period_end: "",
        issue_date: new Date().toISOString().slice(0, 10),
        due_date: "",
        notes: "",
      });
      setShowCreateInvoice(false);
    } catch (err) {
      setInvoiceMessage(getErrorMessage(err));
    } finally {
      setSavingInvoice(false);
    }
  };


  async function deleteInvoice(invoice: InvoiceRecord) {
    // Re-check the admin session before attempting invoice deletion.
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      alert("Only admins can delete invoices.");
      return;
    }

    const invoiceClient = clients.find((client) => client.id === invoice.client_id);
    const clientName = invoiceClient?.name || "Unknown Client";
    const confirmed = window.confirm(
      `Delete ${invoice.invoice_number} of ${clientName} permanently. Are you sure to delete it?`
    );
    if (!confirmed) return;

    setDeletingInvoiceId(invoice.id);
    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase
        .from("invoices")
        .delete()
        .eq("id", invoice.id);

      if (error) throw error;

      setInvoices((prev) => prev.filter((item) => item.id !== invoice.id));
      setPayments((prev) => prev.filter((item) => item.invoice_id !== invoice.id));
      setSelectedInvoice((prev) => prev?.id === invoice.id ? null : prev);
    } catch (err) {
      alert(`Unable to delete invoice: ${getErrorMessage(err)}`);
    } finally {
      setDeletingInvoiceId(null);
    }
  }

  
const recordInvoicePayment = async (input: {
  invoice_id: string;
  amount: number;
  payment_method: string;
  transaction_reference?: string;
  payment_date?: string;
  note?: string;
}) => {
  try {
    const invoice = invoices.find(
      (item) => item.id === input.invoice_id
    );

    if (!invoice) {
      throw new Error("Invoice not found.");
    }

    const amount = Number(input.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Enter a valid payment amount.");
    }

    if (!input.payment_method.trim()) {
      throw new Error("Please select a payment method.");
    }

    if (invoice.status === "cancelled") {
      throw new Error("Cannot record payment for a cancelled invoice.");
    }

    const supabase = createSupabaseClient() as any;

    // Fetch already verified payments for this invoice.
    const { data: existingPayments, error: fetchError } =
      await supabase
        .from("payments")
        .select("amount")
        .eq("invoice_id", invoice.id)
        .eq("status", "paid");

    if (fetchError) throw fetchError;

    const alreadyPaid = (existingPayments || []).reduce(
      (sum: number, payment: { amount: number }) =>
        sum + Number(payment.amount || 0),
      0
    );

    const outstanding = Math.max(
      0,
      Number(invoice.package_price) - alreadyPaid
    );

    if (amount > outstanding) {
      throw new Error(
        `Payment exceeds outstanding balance of ${outstanding.toFixed(2)}.`
      );
    }

    const paymentDate =
      input.payment_date || new Date().toISOString().slice(0, 10);

    // Admin records this payment as verified/paid.
    const { data: newPayment, error: paymentError } =
      await supabase
        .from("payments")
        .insert({
          client_id: invoice.client_id,
          invoice_id: invoice.id,
          amount,
          currency: invoice.currency,
          status: "paid",
          payment_date: paymentDate,
          paid_at: new Date().toISOString(),
          payment_method: input.payment_method.trim(),
          transaction_reference:
            input.transaction_reference?.trim() || null,
          note: input.note?.trim() || null,
        })
        .select(
          "id,client_id,invoice_id,amount,status,payment_date,due_date,paid_at,payment_method,transaction_reference,currency,note"
        )
        .single();

    if (paymentError) throw paymentError;

    const totalPaid = alreadyPaid + amount;

    const newInvoiceStatus =
      totalPaid >= Number(invoice.package_price)
        ? "paid"
        : "partially_paid";

    const { error: invoiceError } = await supabase
      .from("invoices")
      .update({ status: newInvoiceStatus })
      .eq("id", invoice.id);

    if (invoiceError) {
      throw new Error(
        "Payment was saved, but invoice status could not be updated. Refresh and verify the invoice."
      );
    }

    setPayments((prev) => [
      newPayment as PaymentRecord,
      ...prev,
    ]);

    setInvoices((prev) =>
      prev.map((item) =>
        item.id === invoice.id
          ? { ...item, status: newInvoiceStatus }
          : item
      )
    );

    return {
      success: true,
      message:
        newInvoiceStatus === "paid"
          ? "Payment completed. Invoice fully paid."
          : "Installment recorded successfully.",
      totalPaid,
      outstanding: Math.max(
        0,
        Number(invoice.package_price) - totalPaid
      ),
    };
  } catch (err) {
    return {
      success: false,
      message: getErrorMessage(err),
    };
  }
};

  
const sendInvoiceEmail = async (invoice: InvoiceRecord) => {
  if (sendingInvoiceEmail) return;

  setSendingInvoiceEmail(true);
  setEmailMessage("");

  try {
    const supabase = createSupabaseClient() as any;

    const { data, error } = await supabase.functions.invoke(
      "send-invoice",
      {
        body: { invoiceId: invoice.id },
      }
    );

    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    if (!data?.success) throw new Error("Email could not be sent.");

    setEmailMessage("Invoice email sent successfully.");
    
    await loadDashboard();

  } catch (err) {
    setEmailMessage(getErrorMessage(err));
  } finally {
    setSendingInvoiceEmail(false);
  }
};

  
  async function updateClientStatus(status: string) {
    if (!selectedClient || savingStatus) return;

    setSavingStatus(true);
    setStatusMessage("");

    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase
        .from("clients")
        .update({ status })
        .eq("id", selectedClient.id);

      if (error) throw error;

      setClients((prev) =>
        prev.map((client) =>
          client.id === selectedClient.id ? { ...client, status } : client
        )
      );
      setSelectedClient((prev) => prev ? { ...prev, status } : prev);
      setStatusMessage("Client status updated successfully.");
    } catch (err) {
      setStatusMessage(getErrorMessage(err));
    } finally {
      setSavingStatus(false);
    }
  }

  async function deleteClient() {
    if (!selectedClient || deletingClient) return;

    // Re-check the admin session before attempting client deletion.
    const isAdmin = await getAdminSession();
    if (!isAdmin) {
      alert("Only admins can delete clients.");
      return;
    }

    setDeletingClient(true);

    try {
      const supabase = createSupabaseClient() as any;
      const { error } = await supabase
        .from("clients")
        .delete()
        .eq("id", selectedClient.id);

      if (error) throw error;

      const deletedId = selectedClient.id;
      setClients((prev) => prev.filter((client) => client.id !== deletedId));
      setContent((prev) => prev.filter((item) => item.client_id !== deletedId));
      setSelectedClient(null);
      setShowDeleteClient(false);
      await loadDashboard();
    } catch (err) {
      alert(`Unable to delete client: ${getErrorMessage(err)}`);
    } finally {
      setDeletingClient(false);
    }
  }

  const totals = useMemo(() => {
    const pieces = clients.reduce((sum, client) => sum + client.total, 0);
    const completed = content.filter(
      (i) => i.status?.toLowerCase() === "completed"
    ).length;

    // Total actually received, based on verified paid payment records.
    const paid = payments
      .filter((p) => p.status?.toLowerCase() === "paid")
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    // Sum paid installments against each invoice so partially-paid invoices
    // contribute only their remaining balance, not their original full value.
    const paidByInvoice = new Map<string, number>();
    payments
      .filter((p) => p.status?.toLowerCase() === "paid" && p.invoice_id)
      .forEach((payment) => {
        const invoiceId = payment.invoice_id as string;
        paidByInvoice.set(
          invoiceId,
          (paidByInvoice.get(invoiceId) || 0) + Number(payment.amount || 0)
        );
      });

    const invoiceOutstanding = invoices
      .filter((invoice) =>
        invoice.status === "pending" || invoice.status === "partially_paid"
      )
      .reduce((sum, invoice) => {
        const invoiceTotal = Number(invoice.package_price || 0);
        const invoicePaid = paidByInvoice.get(invoice.id) || 0;
        return sum + Math.max(0, invoiceTotal - invoicePaid);
      }, 0);

    // Keep legacy pending payment entries only when they are not attached
    // to an invoice; invoice-linked pending amounts are already represented
    // by the invoice's outstanding balance above.
    const unlinkedPendingPayments = payments
      .filter((p) => p.status?.toLowerCase() === "pending" && !p.invoice_id)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const pending = invoiceOutstanding + unlinkedPendingPayments;

    return {
      pieces,
      completed,
      remaining: Math.max(0, pieces - completed),
      progress: pieces
        ? Math.min(100, Math.round((completed / pieces) * 100))
        : 0,
      paid,
      pending,
      outstanding: invoiceOutstanding,
      activeClients: clients.filter(
        (c) => c.status.toLowerCase() === "active"
      ).length,
      inProgress: content.filter(
        (i) => i.status?.toLowerCase() === "in_progress"
      ).length,
      pendingContent: content.filter(
        (i) => i.status?.toLowerCase() === "pending"
      ).length,
      actualContent: content.length,
    };
  }, [clients, content, payments, invoices]);

  // Actionable business alerts derived from the existing database records.
  const businessAlerts = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const inThirtyDays = new Date(today);
    inThirtyDays.setDate(inThirtyDays.getDate() + 30);

    const overdueInvoices = invoices.filter((invoice) => {
      if (invoice.status === "paid" || invoice.status === "cancelled" || !invoice.due_date) return false;
      const due = new Date(`${invoice.due_date}T00:00:00`);
      return !Number.isNaN(due.getTime()) && due < today;
    });

    const upcomingRenewals = clients.filter((client) => {
      if (!client.expiry || !client.expiry.trim()) return false;
      const expiry = new Date(client.expiry);
      return !Number.isNaN(expiry.getTime()) && expiry >= today && expiry <= inThirtyDays;
    });

    const overdueContent = content.filter((item) => {
      if (item.status?.toLowerCase() === "completed" || !item.due_date) return false;
      const due = new Date(`${item.due_date}T00:00:00`);
      return !Number.isNaN(due.getTime()) && due < today;
    });

    return { overdueInvoices, upcomingRenewals, overdueContent };
  }, [invoices, clients, content]);

  const monthlyPaymentsByCurrency = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return payments
      .filter((payment) => {
        if (payment.status?.toLowerCase() !== "paid") return false;
        const paidDate = payment.paid_at || payment.payment_date;
        if (!paidDate) return false;
        const date = new Date(paidDate);
        return !Number.isNaN(date.getTime()) && date.getMonth() === month && date.getFullYear() === year;
      })
      .reduce((totals, payment) => {
        const currency = payment.currency || "INR";
        totals[currency] = (totals[currency] || 0) + Number(payment.amount || 0);
        return totals;
      }, {} as Record<string, number>);
  }, [payments]);

  const paidPayments = payments.filter((payment) => payment.status?.toLowerCase() === "paid");
  const paidRevenue = paidPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const revenueByCurrency = paidPayments.reduce((acc, payment) => {
    const currency = payment.currency || "INR";
    acc[currency] = (acc[currency] || 0) + Number(payment.amount || 0);
    return acc;
  }, {} as Record<string, number>);
  const expenseByCurrency = expenses.reduce((acc, expense) => {
    const currency = expense.currency || "INR";
    acc[currency] = (acc[currency] || 0) + Number(expense.amount || 0);
    return acc;
  }, {} as Record<string, number>);
  const exchange = Number(exchangeRate);
  const convertedRevenueINR = (revenueByCurrency.INR || 0) + (revenueByCurrency.USD || 0) * (Number.isFinite(exchange) ? exchange : 0);
  const convertedExpensesINR = (expenseByCurrency.INR || 0) + (expenseByCurrency.USD || 0) * (Number.isFinite(exchange) ? exchange : 0);
  const reportMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const monthPayments = paidPayments.filter((payment) => (payment.paid_at || payment.payment_date || "").slice(0, 7) === key);
    const monthExpenses = expenses.filter((expense) => (expense.expense_date || "").slice(0, 7) === key);
    const sumCurrency = (items: { amount: number; currency?: string | null }[], currency: string) => items.filter((item) => (item.currency || "INR") === currency).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return { key, label: date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }), inrRevenue: sumCurrency(monthPayments, "INR"), usdRevenue: sumCurrency(monthPayments, "USD"), inrExpenses: sumCurrency(monthExpenses, "INR"), usdExpenses: sumCurrency(monthExpenses, "USD") };
  });
  const clientRevenueRows = clients.map((client) => ({
    client,
    revenue: paidPayments.filter((payment) => payment.client_id === client.id && (payment.currency || "INR") === (client.currency || "INR")).reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
    paymentCount: paidPayments.filter((payment) => payment.client_id === client.id).length,
  })).sort((a, b) => b.revenue - a.revenue);
  const paidClientIds = new Set(paidPayments.map((payment) => payment.client_id));
  const firstPaidMonthByClient = new Map<string, string>();
  paidPayments.forEach((payment) => {
    const date = (payment.paid_at || payment.payment_date || "").slice(0, 10);
    if (!date) return;
    const previous = firstPaidMonthByClient.get(payment.client_id);
    if (!previous || date < previous) firstPaidMonthByClient.set(payment.client_id, date);
  });
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const newClientsCount = clients.filter((client) => (firstPaidMonthByClient.get(client.id) || "").slice(0, 7) === currentMonthKey).length;
  const returningClientsCount = clients.filter((client) => {
    const firstPaid = firstPaidMonthByClient.get(client.id);
    return Boolean(firstPaid && firstPaid.slice(0, 7) < currentMonthKey);
  }).length;
  const noPaidHistoryCount = clients.filter((client) => !paidClientIds.has(client.id)).length;
  const indiaClientCount = clients.filter((client) => (client.currency || "INR") === "INR").length;
  const internationalClientCount = clients.filter((client) => (client.currency || "INR") !== "INR").length;
  const clientLifetimeValue = clients.map((client) => ({
    client,
    value: paidPayments.filter((payment) => payment.client_id === client.id && (payment.currency || "INR") === (client.currency || "INR")).reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
  })).sort((a, b) => b.value - a.value);
  const upcomingFollowups = followups.filter((item) => item.status !== "completed");

  const filteredClients = clients.filter((c) => {
    const term = search.toLowerCase();

    return (
      c.name.toLowerCase().includes(term) ||
      c.brand.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term)
    ) && (activeFilter === "All" || c.package === activeFilter);
  });

  const visibleContent = content.filter(
    (item) =>
      contentFilterClient === "All" ||
      item.client_id === contentFilterClient
  );

  const sectionTitle =
    activeSection === "Overview" ? "Dashboard Overview" : activeSection === "Outreach Manager" ? `Outreach Manager / ${outreachTab}` : activeSection;



  return (
    <div className="min-h-screen bg-[#F3EFF0] text-[#321923]">
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#D9CDD1] bg-[#FBF8F8] transition-transform duration-300 lg:static lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[82px] items-center justify-between border-b border-[#E8DFE1] px-6">
            <div>
              <div className="font-display text-3xl font-semibold tracking-tight text-[#552632]">CollabConnect</div>
              <div className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#98747D]">Agency Management</div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 lg:hidden" aria-label="Close sidebar">
              <X size={20} />
            </button>
          </div>

          <div className="px-5 pt-7">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#98747D]">Workspace</p>
            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      setActiveSection(item.label);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${activeSection === item.label ? "bg-[#552632] font-medium text-white shadow-md" : "text-[#70545D] hover:bg-[#F0E5E7]"}`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.label === "Clients" && (
                      <span className="ml-auto rounded-full bg-[#F0E1E3] px-2 py-0.5 text-[10px] text-[#552632]">
                        {clients.length}
                      </span>
                    )}
                  </button>
                );
              })}
              <div className="pt-2">
                <button onClick={() => { setOutreachOpen(v => !v); setActiveSection("Outreach Manager"); setOutreachTab("Overview"); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm ${activeSection === "Outreach Manager" ? "bg-[#552632] text-white" : "text-[#70545D] hover:bg-[#F0E5E7]"}`}>
                  <Megaphone size={18}/><span className="flex-1">Outreach Manager</span><ChevronDown size={15}/>
                </button>
                {outreachOpen && <div className="ml-4 mt-1 space-y-1 border-l border-[#D9CDD1] pl-3">
                  {["Overview","Import Contacts","Message Templates","Campaigns","Campaign History","Settings"].map(tab=><button key={tab} onClick={()=>{setActiveSection("Outreach Manager");setOutreachTab(tab);setSidebarOpen(false);}} className={`block w-full rounded-lg px-3 py-2 text-left text-xs ${outreachTab===tab&&activeSection==="Outreach Manager"?"bg-[#F0E1E3] font-semibold text-[#552632]":"text-[#805E68] hover:bg-[#F7F0F1]"}`}>{tab}</button>)}
                </div>}
              </div>
            </nav>
          </div>

          <div className="mt-auto p-5">
            <div className="rounded-2xl bg-[#F0E5E7] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#552632]">
                <Sparkles size={17} />
                <span className="text-xs font-semibold">Agency Workspace</span>
              </div>
              <p className="text-xs leading-5 text-[#70545D]">
                Manage your clients and content operations from one place.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-[#E8DFE1] pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#552632] text-sm font-semibold text-white">CC</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Super Admin</p>
                <p className="text-xs text-[#98747D]">Founder Account</p>
              </div>
            
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 flex w-full items-center gap-3 rounded-xl border border-[#E1D6D9] bg-white px-4 py-3 text-sm font-medium text-[#702F40] transition hover:bg-[#F0E1E3] disabled:opacity-50"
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
              <button onClick={() => setSidebarOpen(true)} className="rounded-lg border border-[#D9CDD1] p-2 lg:hidden" aria-label="Open sidebar">
                <Menu size={20} />
              </button>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#98747D]">
                  Workspace / {activeSection}
                </p>
                <h1 className="font-display text-xl font-semibold sm:text-2xl">{sectionTitle}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => void loadDashboard()}
                disabled={refreshing}
                className="rounded-xl border border-[#E0D5D8] bg-white p-2.5 text-[#552632] disabled:opacity-50"
                aria-label="Refresh"
                title="Refresh dashboard"
              >
                <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-[#F0E5E7] focus:outline-none focus:ring-2 focus:ring-[#963E50]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#552632] text-xs font-semibold text-white">CC</span>
                  <span className="hidden sm:block">
                    <span className="block text-xs font-semibold">CollabConnect</span>
                    <span className="block text-[10px] text-[#98747D]">Super Admin</span>
                  </span>
                  <ChevronDown size={15} className={`text-[#98747D] transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
                </button>
                {profileMenuOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close profile menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-[#E1D6D9] bg-[#FBF9F9] p-2 shadow-xl">
                      <div className="border-b border-[#E8DFE1] px-3 py-2">
                        <p className="text-xs font-semibold text-[#552632]">CollabConnect</p>
                        <p className="text-[10px] text-[#98747D]">Super Admin</p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          void handleLogout();
                        }}
                        disabled={loggingOut}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#702F40] transition hover:bg-[#F0E5E7] disabled:opacity-50"
                      >
                        <LogOut size={16} />
                        {loggingOut ? "Signing out..." : "Logout"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {activeSection === "Outreach Manager" && (
            <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-7 lg:p-10">
              <section className="flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#963E50]">CollabConnect outreach workspace</p><h2 className="mt-1 font-display text-3xl font-semibold">{outreachTab}</h2><p className="mt-1 text-sm text-[#70545D]">Consent-first WhatsApp outreach management.</p></div>
                <button onClick={()=>loadOutreachData().catch(e=>setOutreachMessage(getErrorMessage(e)))} className="rounded-xl border border-[#D9CDD1] bg-white px-4 py-2 text-sm font-semibold text-[#552632]">Refresh</button>
              </section>
              {outreachMessage && <div className="rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">{outreachMessage}</div>}
              {outreachTab === "Overview" && <>
                <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <MiniStat title="Unique contacts" value={String(outreachContacts.length)} icon={<Users size={18}/>} />
                  <MiniStat title="Imports" value={String(outreachImports.length)} icon={<Upload size={18}/>} />
                  <MiniStat title="Campaigns" value={String(outreachCampaigns.length)} icon={<Megaphone size={18}/>} />
                  <MiniStat title="Templates" value={String(outreachTemplates.length)} icon={<MessageSquareText size={18}/>} />
                  <MiniStat title="Sent" value={String(outreachRecipients.filter(r=>["sent","delivered","read"].includes(r.status)).length)} icon={<Send size={18}/>} />
                  <MiniStat title="Delivered" value={String(outreachRecipients.filter(r=>["delivered","read"].includes(r.status)).length)} icon={<CheckCircle2 size={18}/>} />
                  <MiniStat title="Failed" value={String(outreachRecipients.filter(r=>r.status==="failed").length)} icon={<AlertCircle size={18}/>} />
                  <MiniStat title="Pending" value={String(outreachRecipients.filter(r=>["pending","queued","processing"].includes(r.status)).length)} icon={<Activity size={18}/>} />
                </section>
                <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Recent campaigns</h3><div className="mt-3 space-y-2">{outreachCampaigns.slice(0,8).map(c=><div key={c.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white p-3"><div><p className="text-sm font-semibold">{c.name}</p><p className="text-xs text-[#98747D]">{c.total_recipients||0} recipients · {c.created_at?new Date(c.created_at).toLocaleDateString("en-IN"):""}</p></div><span className="text-xs font-semibold text-[#702F40]">{c.status}</span></div>)}{!outreachCampaigns.length&&<p className="text-sm text-[#98747D]">No campaigns yet.</p>}</div></section>
              </>}
              {outreachTab === "Import Contacts" && <div className="grid gap-5 xl:grid-cols-2">
                <section className="space-y-4 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5">
                  <div><h3 className="font-display text-xl font-semibold">CSV / Google Sheets import</h3><p className="mt-1 text-xs text-[#98747D]">Use headers such as Name and Phone. Additional columns are retained in the source rows.</p></div>
                  <input type="file" accept=".csv,text/csv" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setOutreachSourceName(file.name);const rows=parseOutreachCsv(await file.text());setOutreachRows(rows);setOutreachMessage(rows.length?`${rows.length} rows loaded for preview.`:"No data rows found.");}} className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/>
                  <div><label className="text-xs font-semibold text-[#552632]">Google Sheets URL</label><input value={outreachGoogleUrl} onChange={e=>setOutreachGoogleUrl(e.target.value)} placeholder="Paste Google Sheets URL" className="mt-2 w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><button disabled={outreachBusy||!outreachGoogleUrl} onClick={()=>void loadGoogleOutreachSheet()} className="mt-2 rounded-xl bg-[#552632] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Load Sheet</button></div>
                  <label className="flex items-start gap-2 rounded-xl bg-[#F3ECEE] p-3 text-xs text-[#552632]"><input type="checkbox" checked={outreachConsent} onChange={e=>setOutreachConsent(e.target.checked)} className="mt-0.5"/><span>I confirm every contact in this import has explicitly opted in to receive WhatsApp messages. I will honor all opt-outs.</span></label>
                  <button disabled={outreachBusy||!outreachRows.length||!outreachConsent} onClick={()=>void importOutreach(outreachRows,outreachSourceName.startsWith("Google Sheet")?"google_sheets":"csv",outreachSourceName)} className="w-full rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{outreachBusy?"Importing...":`Import ${outreachRows.length} rows`}</button>
                  <p className="text-[11px] text-[#98747D]">Google Sheets must be shared as Anyone with the link — Viewer. Excel .xlsx/.xls parsing and private Google Sheets OAuth are not enabled in this version; export Excel as CSV first.</p>
                </section>
                <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Preview</h3><p className="mt-1 text-xs text-[#98747D]">{outreachSourceName||"No source selected"} · {outreachRows.length} rows</p><div className="mt-3 max-h-[350px] overflow-auto rounded-xl border border-[#EAE1E3] bg-white"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-[#F3ECEE]"><tr>{Object.keys(outreachRows[0]||{}).slice(0,5).map(h=><th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{outreachRows.slice(0,25).map((r,i)=><tr key={i} className="border-t border-[#F0E8EA]">{Object.values(r).slice(0,5).map((v,j)=><td key={j} className="max-w-[130px] truncate p-2">{v}</td>)}</tr>)}</tbody></table>{!outreachRows.length&&<p className="p-5 text-sm text-[#98747D]">Select a source to preview.</p>}</div></section>
                <section className="xl:col-span-2 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Import history</h3><div className="mt-3 space-y-2">{outreachImports.map(i=><div key={i.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white p-3 text-sm"><span className="font-medium">{i.source_name||i.file_name||i.source_type}</span><span className="text-xs text-[#98747D]">{i.total_rows||0} rows · {i.eligible_count||0} eligible · {i.invalid_count||0} invalid · {i.duplicate_count||0} duplicates</span></div>)}{!outreachImports.length&&<p className="text-sm text-[#98747D]">No imports yet.</p>}</div></section>
              </div>}
              {outreachTab === "Message Templates" && <div className="grid gap-5 xl:grid-cols-2">
                <form onSubmit={saveOutreachTemplate} className="space-y-3 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">{outreachTemplateForm.id?"Edit template":"Create template"}</h3><input required value={outreachTemplateForm.name} onChange={e=>setOutreachTemplateForm(p=>({...p,name:e.target.value}))} placeholder="Template name" className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><div className="grid grid-cols-2 gap-2"><select value={outreachTemplateForm.category} onChange={e=>setOutreachTemplateForm(p=>({...p,category:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"><option>UTILITY</option><option>MARKETING</option><option>AUTHENTICATION</option></select><input value={outreachTemplateForm.language} onChange={e=>setOutreachTemplateForm(p=>({...p,language:e.target.value}))} placeholder="Language" className="min-w-0 rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/></div><input value={outreachTemplateForm.meta_template_name} onChange={e=>setOutreachTemplateForm(p=>({...p,meta_template_name:e.target.value}))} placeholder="Meta template name" className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><textarea required rows={6} value={outreachTemplateForm.message} onChange={e=>setOutreachTemplateForm(p=>({...p,message:e.target.value}))} placeholder="Hi {{name}}, ..." className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><p className="text-xs text-[#98747D]">Personalization token: {"{{name}}"} only. Preview: {outreachTemplateForm.message.replace(/{{\s*name\s*}}/g,"Ravi")}</p><button disabled={outreachBusy} className="w-full rounded-xl bg-[#552632] p-3 text-sm font-semibold text-white">Save template</button></form>
                <section className="space-y-2 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Saved templates</h3>{outreachTemplates.map(t=><div key={t.id} className="rounded-xl border border-[#EAE1E3] bg-white p-3"><div className="flex flex-wrap justify-between gap-2"><div><p className="text-sm font-semibold">{t.name}</p><p className="text-xs text-[#98747D]">{t.category} · Meta: {t.meta_status||"not synced"}</p></div><div className="flex gap-3 text-xs font-semibold"><button onClick={()=>setOutreachTemplateForm({id:t.id,name:t.name,message:t.message,language:t.language||"en",category:t.category||"UTILITY",meta_template_name:t.meta_template_name||""})}>Edit</button><button onClick={async()=>{if(confirm("Delete this template?")){const db=createSupabaseClient() as any;const {error}=await db.from("outreach_templates").delete().eq("id",t.id);setOutreachMessage(error?getErrorMessage(error):"Template deleted.");await loadOutreachData();}}}>Delete</button></div></div><p className="mt-2 whitespace-pre-wrap text-xs text-[#70545D]">{t.message}</p></div>)}{!outreachTemplates.length&&<p className="text-sm text-[#98747D]">No templates saved yet.</p>}</section>
              </div>}
              {outreachTab === "Campaigns" && <div className="space-y-5">
                <form onSubmit={createOutreachCampaign} className="grid gap-3 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 md:grid-cols-2"><h3 className="font-display text-xl font-semibold md:col-span-2">Create campaign draft</h3><input required value={outreachCampaignForm.name} onChange={e=>setOutreachCampaignForm(p=>({...p,name:e.target.value}))} placeholder="Campaign name" className="rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><select required value={outreachCampaignForm.import_id} onChange={e=>setOutreachCampaignForm(p=>({...p,import_id:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"><option value="">Select contact import</option>{outreachImports.map(i=><option key={i.id} value={i.id}>{i.source_name||i.file_name||i.id} · {i.eligible_count||0} eligible</option>)}</select><select required value={outreachCampaignForm.template_id} onChange={e=>setOutreachCampaignForm(p=>({...p,template_id:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"><option value="">Select message template</option>{outreachTemplates.filter(t=>t.is_active).map(t=><option key={t.id} value={t.id}>{t.name} · {t.meta_status||"status unknown"}</option>)}</select><input type="number" min="1" value={outreachCampaignForm.daily_limit} onChange={e=>setOutreachCampaignForm(p=>({...p,daily_limit:e.target.value}))} placeholder="Daily limit" className="rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm"/><button disabled={outreachBusy} className="rounded-xl bg-[#552632] p-3 text-sm font-semibold text-white md:col-span-2">Create draft & build recipient list</button></form>
                <section className="space-y-3 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5">
                  <h3 className="font-display text-xl font-semibold">Campaign workspace</h3>
                  {outreachCampaigns.map(c=>{
                    const campaignRecipients=outreachRecipients.filter(r=>r.campaign_id===c.id);
                    return <div key={c.id} className="rounded-xl border border-[#EAE1E3] bg-white p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">{c.name}</p>
                          <p className="mt-1 text-xs text-[#98747D]">{c.total_recipients||0} total · {c.sent_count||0} sent · {c.delivered_count||0} delivered · {c.failed_count||0} failed · {c.remaining_count||0} remaining</p>
                          <p className="mt-1 text-xs text-[#98747D]">Status: {c.status} · Approval: {c.approval_status}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {c.approval_status!=="approved"&&<button onClick={()=>void updateOutreachCampaign(c.id,{approval_status:"approved",approved_at:new Date().toISOString()})} className="rounded-lg bg-[#F0E1E3] px-3 py-2 text-xs font-semibold text-[#552632]">Approve</button>}
                          {c.status==="running"&&<button onClick={()=>void updateOutreachCampaign(c.id,{status:"paused",paused_at:new Date().toISOString()})} className="rounded-lg border px-3 py-2 text-xs">Pause</button>}
                          {c.status==="paused"&&<button onClick={()=>void updateOutreachCampaign(c.id,{status:"draft"})} className="rounded-lg border px-3 py-2 text-xs">Resume draft</button>}
                          <button onClick={()=>void updateOutreachCampaign(c.id,{status:"stopped",stop_reason:"Stopped by admin"})} className="rounded-lg border border-[#E5CDD2] px-3 py-2 text-xs text-[#702F40]">Stop</button>
                        </div>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F0E5E7]"><div className="h-full bg-[#80505D]" style={{width:`${Math.min(100,Number(c.total_recipients)?(Number(c.processed_count||0)/Number(c.total_recipients))*100:0)}%`}}/></div>
                      <p className="mt-1 text-[11px] text-[#98747D]">{c.processed_count||0} processed / {c.total_recipients||0}</p>
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold text-[#552632]">Recipient message preview</p>
                        {campaignRecipients.map(r=>{
                          const contact=outreachContacts.find(x=>x.id===r.contact_id);
                          return <div key={r.id} className="rounded-lg border border-[#EAE1E3] bg-[#FBF9F9] p-3">
                            <p className="text-xs font-semibold">{contact?.name||"Contact"} · {contact?.phone_normalized||""}</p>
                            <p className="mt-2 whitespace-pre-wrap text-xs text-[#70545D]">{r.personalized_message||"No personalized message saved."}</p>
                          </div>;
                        })}
                        {!campaignRecipients.length&&<p className="text-xs text-[#98747D]">No recipients in this campaign yet.</p>}
                      </div>
                    </div>;
                  })}
                  {!outreachCampaigns.length&&<p className="text-sm text-[#98747D]">No campaigns created.</p>}
                </section>
                <p className="rounded-xl bg-[#F3ECEE] p-3 text-xs text-[#702F40]">Sending is intentionally not triggered from this screen. A secured WhatsApp Cloud API queue/worker and Meta-approved template validation must be deployed before any campaign can send. Approval here records admin approval only.</p>
              </div>}
              {outreachTab === "Campaign History" && <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Campaign history</h3><div className="mt-3 space-y-3">{outreachCampaigns.map(c=>{const rec=outreachRecipients.filter(r=>r.campaign_id===c.id);return <div key={c.id} className="rounded-xl border border-[#EAE1E3] bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><p className="font-semibold">{c.name}</p><span className="text-xs text-[#98747D]">{c.status}</span></div><p className="mt-1 text-xs text-[#70545D]">Total {c.total_recipients||0} · Attempted {c.processed_count||0} · Sent {c.sent_count||0} · Delivered {c.delivered_count||0} · Failed {c.failed_count||0} · Remaining {c.remaining_count||0}</p><div className="mt-2 flex flex-wrap gap-2 text-xs">{["pending","sent","delivered","read","failed","skipped"].map(status=><span key={status} className="rounded-full bg-[#F3ECEE] px-2 py-1">{status}: {rec.filter(r=>r.status===status).length}</span>)}</div></div>})}{!outreachCampaigns.length&&<p className="text-sm text-[#98747D]">No campaign history.</p>}</div><p className="mt-4 text-xs text-[#98747D]">No cost calculations are included in Campaign History.</p></section>}
              {outreachTab === "Settings" && <form onSubmit={saveOutreachSettings} className="max-w-2xl space-y-4 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5"><h3 className="font-display text-xl font-semibold">Outreach controls</h3><label className="block text-sm">Daily message limit<input type="number" min="1" value={outreachSettings.daily_limit} onChange={e=>setOutreachSettings((p:any)=>({...p,daily_limit:e.target.value}))} className="mt-2 w-full rounded-xl border border-[#D9CDD1] bg-white p-3"/></label><label className="block text-sm">Maximum retry attempts<input type="number" min="0" max="5" value={outreachSettings.max_retry_attempts} onChange={e=>setOutreachSettings((p:any)=>({...p,max_retry_attempts:e.target.value}))} className="mt-2 w-full rounded-xl border border-[#D9CDD1] bg-white p-3"/></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!outreachSettings.pause_on_warning} onChange={e=>setOutreachSettings((p:any)=>({...p,pause_on_warning:e.target.checked}))}/>Pause on warning</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!outreachSettings.retry_failed_messages} onChange={e=>setOutreachSettings((p:any)=>({...p,retry_failed_messages:e.target.checked}))}/>Allow safe retries for failed messages</label><button disabled={outreachBusy} className="rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white">Save settings</button><p className="text-xs text-[#98747D]">These settings are stored in Supabase. They take effect in the worker only after the sending/queue Edge Function is deployed.</p></form>}
            </div>
          )}

          {/* OVERVIEW PAGE */}
          {activeSection === "Overview" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <section>
                <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Agency live overview</p>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">Welcome back, Founder.</h2>
                <p className="mt-2 text-sm text-[#70545D]">Here's what's happening with your agency today.</p>
              </section>

              {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

              <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8C9CD] bg-[#FBF9F9] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#98747D]">Overdue invoices</p>
                    <AlertCircle size={17} className="text-[#A33D4D]" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-[#702F40]">{loading ? "—" : businessAlerts.overdueInvoices.length}</p>
                  <button onClick={() => setActiveSection("Payments")} className="mt-2 text-xs font-semibold text-[#702F40] underline underline-offset-2">Review payment follow-ups</button>
                </div>
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#98747D]">Renewals in 30 days</p>
                    <CalendarDays size={17} className="text-[#805E68]" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-[#552632]">{loading ? "—" : businessAlerts.upcomingRenewals.length}</p>
                  <button onClick={() => setActiveSection("Clients")} className="mt-2 text-xs font-semibold text-[#702F40] underline underline-offset-2">Review client timelines</button>
                </div>
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#98747D]">Overdue content</p>
                    <Clapperboard size={17} className="text-[#805E68]" />
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-[#552632]">{loading ? "—" : businessAlerts.overdueContent.length}</p>
                  <button onClick={() => setActiveSection("Content Management")} className="mt-2 text-xs font-semibold text-[#702F40] underline underline-offset-2">Review content deadlines</button>
                </div>
              </section>

              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Financial pulse</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#552632]">Collected this month</h3>
                  </div>
                  <span className="text-xs text-[#98747D]">Based on paid payment records</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {Object.entries(monthlyPaymentsByCurrency).length ? Object.entries(monthlyPaymentsByCurrency).map(([currency, amount]) => (
                    <div key={currency} className="min-w-[150px] rounded-xl bg-[#F3ECEE] px-4 py-3">
                      <p className="text-xs text-[#98747D]">{currency}</p>
                      <p className="mt-1 font-sans tabular-nums text-xl font-semibold text-[#552632]">{money(amount, currency)}</p>
                    </div>
                  )) : <p className="text-sm text-[#98747D]">No paid payments recorded for the current month yet.</p>}
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard title="Total Clients" value={loading ? "—" : String(clients.length).padStart(2, "0")} detail="All registered clients" icon={<Users size={20} />} trend={`${totals.activeClients} active`} />
                <StatCard title="Active Packages" value={loading ? "—" : String(clients.filter((c) => c.packageId).length).padStart(2, "0")} detail="Clients with a package" icon={<Package size={20} />} trend={`${packages.length} packages available`} />
                <StatCard title="Total Content" value={loading ? "—" : String(totals.pieces).padStart(2, "0")} detail="Package entitlement" icon={<Clapperboard size={20} />} trend={`${totals.remaining} remaining`} />
                <StatCard title="Published" value={loading ? "—" : String(totals.completed).padStart(2, "0")} detail="Marked as published" icon={<CheckCircle2 size={20} />} trend={`${totals.progress}% overall progress`} />
                <StatCard title="Collected Revenue" value={loading ? "—" : money(totals.paid)} detail="Payments marked as paid" icon={<CreditCard size={20} />} trend="From payment records" />
                <StatCard title="Pending Payments" value={loading ? "—" : money(totals.pending)} detail="Unpaid invoice balances + unlinked pending payments" icon={<Activity size={20} />} trend="Needs follow-up" />
              </section>

              <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Overall performance</p>
                      <h3 className="mt-2 font-display text-2xl font-semibold">Content Delivery</h3>
                    </div>
                    <span className="rounded-full bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">Live data</span>
                  </div>

                  <div className="mt-8 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-5xl font-semibold text-[#552632]">{loading ? "—" : `${totals.progress}%`}</p>
                      <p className="mt-1 text-xs text-[#98747D]">Overall completion</p>
                    </div>
                    <p className="text-sm text-[#70545D]"><strong className="text-[#552632]">{totals.completed}</strong> / {totals.pieces} pieces</p>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#E8DFE1]">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#552632] to-[#C78F91] transition-all" style={{ width: `${totals.progress}%` }} />
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-[#F3ECEE] p-3"><p className="text-lg font-semibold text-[#552632]">{totals.completed}</p><p className="text-[10px] text-[#98747D]">Published</p></div>
                    <div className="rounded-xl bg-[#F3ECEE] p-3"><p className="text-lg font-semibold text-[#552632]">{totals.inProgress}</p><p className="text-[10px] text-[#98747D]">In Progress</p></div>
                    <div className="rounded-xl bg-[#F3ECEE] p-3"><p className="text-lg font-semibold text-[#552632]">{totals.pendingContent}</p><p className="text-[10px] text-[#98747D]">Pending</p></div>
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-[#321923] via-[#552632] to-[#783947] p-6 text-white shadow-lg">
                  <span className="text-xs font-medium uppercase tracking-[0.17em] text-white/65">Agency Snapshot</span>
                  <h3 className="mt-5 font-display text-3xl font-semibold">Your agency at a glance.</h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">Live client, package and content information from your workspace.</p>

                  <div className="mt-7 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{clients.length}</p><p className="mt-1 text-[11px] text-white/65">Total clients</p></div>
                    <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{totals.remaining}</p><p className="mt-1 text-[11px] text-white/65">Remaining pieces</p></div>
                    <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{totals.actualContent}</p><p className="mt-1 text-[11px] text-white/65">Tracked content</p></div>
                    <div className="rounded-xl border border-white/15 bg-white/10 p-4"><p className="text-2xl font-semibold">{totals.activeClients}</p><p className="mt-1 text-[11px] text-white/65">Active clients</p></div>
                  </div>

                  <button onClick={() => setActiveSection("Clients")} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#552632] transition hover:bg-[#F0E5E7]">
                    Open Client Directory <ArrowUpRight size={16} />
                  </button>
                </div>
              </section>

              <footer className="flex flex-col justify-between gap-2 border-t border-[#D9CDD1] py-5 text-xs text-[#98747D] sm:flex-row">
                <p>© 2026 CollabConnect. All rights reserved.</p>
                <p>Agency Management Workspace · Live Database</p>
              </footer>
            </div>
          )}

          {/* CLIENTS PAGE */}
          {activeSection === "Clients" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Client workspace</p>
                  <h2 className="font-display text-3xl font-semibold sm:text-4xl">Client Management</h2>
                  <p className="mt-2 text-sm text-[#70545D]">Manage client records, packages, service timelines and account details.</p>
                </div>

                <button onClick={() => {
                  setFormMessage("");
                  setNewClient(emptyClient);
                  setShowAddClient(true);
                }} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-medium text-white">
                  <Plus size={17} /> Add New Client
                </button>
              </section>

              {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

              <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <MiniStat title="Total Clients" value={loading ? "—" : String(clients.length)} icon={<Users size={18} />} />
                <MiniStat title="Active Clients" value={loading ? "—" : String(totals.activeClients)} icon={<CheckCircle2 size={18} />} />
                <MiniStat title="Packages Assigned" value={loading ? "—" : String(clients.filter((c) => c.packageId).length)} icon={<Package size={18} />} />
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFE1] p-5 sm:flex-row sm:items-center sm:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Database directory</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold">All Clients</h3>
                    <p className="mt-1 text-xs text-[#98747D]">Search and manage your registered clients.</p>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98747D]" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, brand, email..." className="w-full rounded-xl border border-[#D9CDD1] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#963E50]" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-b border-[#E8DFE1] px-5 py-4 sm:px-7">
                  <span className="mr-1 text-xs font-semibold text-[#98747D]">Package:</span>
                  {["All", ...Array.from(new Set(clients.map((c) => c.package).filter((p) => p !== "No package")))].map((filter) => (
                    <button key={filter} onClick={() => setActiveFilter(filter)} className={`rounded-full px-4 py-2 text-xs font-medium transition ${activeFilter === filter ? "bg-[#552632] text-white" : "border border-[#E1D6D9] bg-white text-[#70545D] hover:bg-[#F0E5E7]"}`}>
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] table-fixed text-left">
  <colgroup>
    <col style={{ width: "24%" }} />
    <col style={{ width: "19%" }} />
    <col style={{ width: "19%" }} />
    <col style={{ width: "16%" }} />
    <col style={{ width: "11%" }} />
    <col style={{ width: "11%" }} />
  </colgroup>
                    <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]">
                      <tr>
                        <th className="px-7 py-4">Client</th>
                        <th className="px-5 py-4">Package / Price</th>
                        <th className="px-5 py-4">Content Progress</th>
                        <th className="px-5 py-4">Timeline</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#EAE1E3]">
                      {loading && (
                        <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#98747D]"><Loader2 className="mr-2 inline animate-spin" size={17} />Loading clients...</td></tr>
                      )}

                      {!loading && filteredClients.map((c) => {
                        const pct = c.total ? Math.min(100, Math.round(c.completed / c.total * 100)) : 0;

                        return (
                          <tr key={c.id} className="hover:bg-[#F7F1F2]">
                            <td className="px-7 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A66A78] text-xs font-semibold text-white">{initials(c.name)}</div>
                                <div>
                                  <p className="text-sm font-semibold">{c.name}</p>
                                  <p className="mt-1 text-[11px] text-[#98747D]">{c.brand}</p>
                                  <p className="mt-1 text-[10px] text-[#98747D]">{c.email}</p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-5">
  <div className="flex min-w-0 flex-col items-start">
    <span className="inline-flex max-w-full whitespace-nowrap rounded-lg bg-[#F0E1E3] px-3 py-1.5 text-xs font-semibold text-[#702F40]">
      {c.package}
    </span>

    <p className="mt-2 whitespace-nowrap text-xs font-semibold text-[#321923]">
      {money(c.agreedPrice, c.currency)} / month
    </p>

    {c.agreedPrice < c.price && (
      <p className="mt-1 whitespace-nowrap text-[10px] text-[#98747D]">
        Standard: {money(c.price, c.currency)}
      </p>
    )}
  </div>
</td>

                            <td className="px-5 py-5">
                              <div className="w-36">
                                <div className="mb-2 flex justify-between text-xs"><span className="font-semibold">{pct}%</span><span className="text-[#98747D]">{c.completed}/{c.total}</span></div>
                                <div className="h-2 overflow-hidden rounded-full bg-[#E8DFE1]"><div className="h-full rounded-full bg-[#963E50]" style={{ width: `${pct}%` }} /></div>
                                <p className="mt-1 text-[10px] text-[#98747D]">{Math.max(0, c.total - c.completed)} remaining</p>
                              </div>
                            </td>

                            <td className="px-5 py-5">
                              <p className="text-xs font-medium">{c.start}</p>
                              <p className="mt-1 text-[11px] text-[#98747D]">Till {c.expiry}</p>
                            </td>

                            <td className="px-5 py-5">
                              <span className={`flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium ${
                                c.status.toLowerCase() === "active"
                                  ? "bg-[#E7F0E8] text-[#416A4A]"
                                  : c.status.toLowerCase() === "paused"
                                  ? "bg-[#FFF1D9] text-[#93651D]"
                                  : c.status.toLowerCase() === "completed"
                                  ? "bg-[#E5E9F7] text-[#485B9A]"
                                  : "bg-[#F0E1E3] text-[#702F40]"
                              }`}>
                                {c.status.toLowerCase() === "paused" ? "On Hold" : c.status}
                              </span>
                            </td>

                            <td className="px-5 py-5">
                              <button onClick={() => {
                                setStatusMessage("");
                                setSelectedClient(c);
                              }} className="rounded-lg border border-[#D9CDD1] bg-white px-3 py-2 text-xs font-medium text-[#552632] hover:bg-[#F0E1E3]">
                                View Details
                              </button>
                            </td>
                          </tr>
                        );
                      })}

                      {!loading && filteredClients.length === 0 && (
                        <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#98747D]">No matching clients found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-[#E8DFE1] px-7 py-4 text-xs text-[#98747D]">Showing {filteredClients.length} of {clients.length} database clients</div>
              </section>

              <footer className="flex flex-col justify-between gap-2 border-t border-[#D9CDD1] py-5 text-xs text-[#98747D] sm:flex-row">
                <p>© 2026 CollabConnect. All rights reserved.</p>
                <p>Client Management Workspace · Live Database</p>
              </footer>
            </div>
          )}

          {/* CONTENT MANAGEMENT */}
          {activeSection === "Content Management" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Deliverables workspace</p>
                  <h2 className="font-display text-3xl font-semibold sm:text-4xl">Content Management</h2>
                  <p className="mt-2 text-sm text-[#70545D]">Create, track, update and publish client deliverables.</p>
                </div>

                <button onClick={() => {
                  resetContentForm();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-medium text-white">
                  <Plus size={17} /> New Deliverable
                </button>
              </div>

              {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                <StatCard title="Total Deliverables" value={loading ? "—" : String(totals.pieces)} detail="Package entitlement" icon={<Clapperboard size={20} />} trend={`${totals.remaining} remaining`} />
                <StatCard title="Added Content" value={loading ? "—" : String(totals.actualContent)} detail="Deliverables added to tracker" icon={<FileText size={20} />} trend={`${totals.actualContent} tracked items`} />
                <StatCard title="Published" value={String(totals.completed)} detail="Marked as published" icon={<CheckCircle2 size={20} />} trend={`${totals.progress}% completion`} />
                <StatCard title="In Progress" value={String(totals.inProgress)} detail="Currently being worked on" icon={<Activity size={20} />} trend="Across all clients" />
                <StatCard title="Pending" value={String(totals.pendingContent)} detail="Not started yet" icon={<CalendarDays size={20} />} trend="Needs action" />
              </div>

              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <div className="mb-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">{editingContentId ? "Edit existing item" : "Create new item"}</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">{editingContentId ? "Update Deliverable" : "Add Deliverable"}</h3>
                </div>

                <form onSubmit={saveContent} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField label="Client" value={contentForm.client_id} onChange={(v) => setContentForm({ ...contentForm, client_id: v })} required>
                      <option value="">Select client</option>
                      {clients.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.brand}</option>)}
                    </SelectField>

                    <FormField label="Content Title" value={contentForm.title} required onChange={(v) => setContentForm({ ...contentForm, title: v })} placeholder="Example: Reel – Brand introduction" />

                    <SelectField label="Content Type" value={contentForm.content_type} onChange={(v) => setContentForm({ ...contentForm, content_type: v })}>
                      <option value="reel">Reel</option>
                      <option value="story">Story</option>
                      <option value="post">Static Post</option>
                      <option value="carousel">Carousel</option>
                    </SelectField>

                    <SelectField label="Status" value={contentForm.status} onChange={(v) => setContentForm({ ...contentForm, status: v })}>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Published</option>
                    </SelectField>

                    <FormField label="Due Date" value={contentForm.due_date} type="date" onChange={(v) => setContentForm({ ...contentForm, due_date: v })} />

                    <SelectField label="Platform" value={contentForm.platform} onChange={(v) => setContentForm({ ...contentForm, platform: v })}>
                      <option>Instagram</option>
                      <option>Facebook</option>
                      <option>YouTube</option>
                      <option>LinkedIn</option>
                      <option>Other</option>
                    </SelectField>
                  </div>

                  <FormField label="Content / Published URL" value={contentForm.content_url} onChange={(v) => setContentForm({ ...contentForm, content_url: v })} placeholder="https://..." />
                  <TextAreaField label="Caption / Content Brief" value={contentForm.caption} onChange={(v) => setContentForm({ ...contentForm, caption: v })} placeholder="Caption or brief..." />
                  <TextAreaField label="Internal Notes" value={contentForm.internal_notes} onChange={(v) => setContentForm({ ...contentForm, internal_notes: v })} placeholder="Private notes for your team..." />

                  {contentMessage && <p role="alert" className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">{contentMessage}</p>}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    {editingContentId && <button type="button" onClick={resetContentForm} className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]">Cancel Edit</button>}
                    <button type="submit" disabled={savingContent || clients.length === 0} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">
                      {savingContent && <Loader2 size={16} className="animate-spin" />}
                      {savingContent ? "Saving..." : editingContentId ? "Update Deliverable" : "Save Deliverable"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-[#E8DFE1] p-5 sm:flex-row sm:items-center sm:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Content tracker</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold">All Deliverables</h3>
                  </div>

                  <SelectField label="Filter by client" value={contentFilterClient} onChange={setContentFilterClient}>
                    <option value="All">All Clients</option>
                    {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </SelectField>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]">
                      <tr>
                        <th className="px-6 py-4">Deliverable</th>
                        <th className="px-5 py-4">Client</th>
                        <th className="px-5 py-4">Type</th>
                        <th className="px-5 py-4">Due Date</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE1E3]">
                      {visibleContent.map((item) => {
                        const client = clients.find((c) => c.id === item.client_id);
                        return (
                          <tr key={item.id} className="hover:bg-[#F7F1F2]">
                            <td className="px-6 py-4">
                              <p className="text-sm font-semibold">{item.title || "Untitled content"}</p>
                              <p className="mt-1 text-[11px] text-[#98747D]">{item.platform || "Platform not set"}</p>
                              {item.content_url && <a href={item.content_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#963E50] underline">Open URL <ExternalLink size={12} /></a>}
                            </td>
                            <td className="px-5 py-4 text-sm">{client?.name || "Unknown client"}</td>
                            <td className="px-5 py-4 text-xs capitalize">{item.content_type === "post" ? "Static Post" : item.content_type}</td>
                            <td className="px-5 py-4 text-xs">{formatDate(item.due_date)}</td>
                            <td className="px-5 py-4">
                              <select value={item.status} onChange={(e) => void updateContentStatus(item, e.target.value)} className="rounded-lg border border-[#DED1D5] bg-white px-2 py-2 text-xs">
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Published</option>
                              </select>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <button onClick={() => startEditContent(item)} className="rounded-lg border border-[#D9CDD1] bg-white p-2 text-[#552632]" aria-label="Edit deliverable"><Pencil size={15} /></button>
                                <button onClick={() => setDeleteContentId(item.id)} className="rounded-lg border border-[#E5CDD2] bg-white p-2 text-[#963E50]" aria-label="Delete deliverable"><Trash2 size={15} /></button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {visibleContent.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-[#98747D]">No deliverables found. Add your first content item above.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}



{/* PAYMENTS & INVOICE MANAGEMENT */}
{activeSection === "Payments" && (
  <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">

    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">
          Finance workspace
        </p>
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">
          Payments & Invoices
        </h2>
        <p className="mt-2 text-sm text-[#70545D]">
          Create invoices and manage client billing records.
        </p>
      </div>

      <button
        onClick={() => {
          setInvoiceMessage("");
          setInvoiceForm({
            client_id: "",
            billing_period_start: "",
            billing_period_end: "",
            issue_date: new Date().toISOString().slice(0, 10),
            due_date: "",
            notes: "",
          });
          setShowCreateInvoice(true);
        }}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white"
      >
        <Plus size={17} /> Create Invoice
      </button>
    </section>

    {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

    {invoiceMessage && (
      <p className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">
        {invoiceMessage}
      </p>
    )}

    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard
        title="Total Invoices"
        value={String(invoices.length)}
        detail="All billing records"
        icon={<Receipt size={20} />}
        trend="Invoice database"
      />
      <StatCard
        title="Pending Invoices"
        value={String(invoices.filter(i => i.status === "pending" || i.status === "partially_paid").length)}
        detail="Awaiting full payment"
        icon={<Activity size={20} />}
        trend="Needs follow-up"
      />
      <StatCard
        title="Paid Invoices"
        value={String(invoices.filter(i => i.status === "paid").length)}
        detail="Fully settled"
        icon={<CheckCircle2 size={20} />}
        trend="Completed invoices"
      />
      <StatCard
        title="Outstanding Amount"
        value={money(totals.outstanding)}
        detail="Remaining balance after recorded installments"
        icon={<CreditCard size={20} />}
        trend="Invoice totals"
      />
    </section>

    <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">

      <div className="flex flex-col justify-between gap-4 border-b border-[#E8DFE1] p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">
            Billing records
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold">
            All Invoices
          </h3>
        </div>

        <div className="relative w-full sm:w-72">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98747D]" />
          <input
            value={invoiceSearch}
            onChange={e => setInvoiceSearch(e.target.value)}
            placeholder="Search invoice or client..."
            className="w-full rounded-xl border border-[#D9CDD1] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#963E50]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E8DFE1] px-5 py-4 sm:px-7">
        {["All", "draft", "pending", "partially_paid", "paid", "cancelled"].map(status => (
          <button
            key={status}
            onClick={() => setInvoiceFilter(status)}
            className={`rounded-full px-4 py-2 text-xs font-medium ${
              invoiceFilter === status
                ? "bg-[#552632] text-white"
                : "border border-[#E1D6D9] bg-white text-[#70545D]"
            }`}
          >
            {status === "All" ? "All" : status.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]">
            <tr>
              <th className="px-6 py-4">Invoice</th>
              <th className="px-5 py-4">Client</th>
              <th className="px-5 py-4">Package</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Due Date</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EAE1E3]">
            {invoices
              .filter(invoice => {
                const client = clients.find(c => c.id === invoice.client_id);
                const term = invoiceSearch.toLowerCase();

                const matchesSearch =
                  invoice.invoice_number.toLowerCase().includes(term) ||
                  invoice.package_name.toLowerCase().includes(term) ||
                  (client?.name || "").toLowerCase().includes(term);

                return matchesSearch &&
                  (invoiceFilter === "All" || invoice.status === invoiceFilter);
              })
              .map(invoice => {
                const client = clients.find(c => c.id === invoice.client_id);

                return (
                  <tr key={invoice.id} className="hover:bg-[#F7F1F2]">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[#552632]">
                        {invoice.invoice_number}
                      </p>
                      <p className="mt-1 text-[10px] text-[#98747D]">
                        Issued {formatDate(invoice.issue_date)}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium">{client?.name || "Unknown client"}</p>
                      <p className="mt-1 text-[10px] text-[#98747D]">{client?.email || ""}</p>
                    </td>

                    <td className="px-5 py-4 text-sm">{invoice.package_name}</td>

                    <td className="px-5 py-4 font-sans tabular-nums text-sm font-semibold">
                      {money(Number(invoice.package_price), invoice.currency)}
                    </td>

                    <td className="px-5 py-4 text-xs">{formatDate(invoice.due_date)}</td>

                    <td className="px-5 py-4">
                      <span className={`inline-flex min-w-[104px] items-center justify-center whitespace-nowrap rounded-full px-3 py-2 text-[10px] font-semibold capitalize leading-none ${
                        invoice.status === "paid"
                          ? "bg-[#E7F0E8] text-[#416A4A]"
                          : invoice.status === "cancelled"
                          ? "bg-[#F0E1E3] text-[#702F40]"
                          : invoice.status === "partially_paid"
                          ? "bg-[#FFF1D9] text-[#93651D]"
                          : "bg-[#F0E5E7] text-[#702F40]"
                      }`}>
                        {invoice.status === "partially_paid" ? "Partially Paid" : invoice.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(invoice)}
                          className="flex items-center gap-2 rounded-lg border border-[#D9CDD1] bg-white px-3 py-2 text-xs font-semibold text-[#552632]"
                        >
                          <Eye size={14} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteInvoice(invoice)}
                          disabled={deletingInvoiceId === invoice.id}
                          className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete invoice (admin only)"
                        >
                          {deletingInvoiceId === invoice.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                          {deletingInvoiceId === invoice.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

            {invoices.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center text-sm text-[#98747D]">
                  No invoices created yet. Create your first invoice.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>

    {/* CREATE INVOICE MODAL */}
    {showCreateInvoice && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5">
        <form
          onSubmit={createInvoice}
          className="my-auto w-full max-w-2xl space-y-5 rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-7"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#98747D]">
                Billing setup
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#552632]">
                Create Invoice
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateInvoice(false)}
              className="rounded-xl border border-[#D9CDD1] bg-white p-2"
            >
              <X size={18} />
            </button>
          </div>

          <SelectField
            label="Select Client"
            required
            value={invoiceForm.client_id}
            onChange={v => setInvoiceForm(prev => ({ ...prev, client_id: v }))}
          >
            <option value="">Choose a client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>
                {client.name} — {client.brand}
              </option>
            ))}
          </SelectField>

          {invoiceForm.client_id && (() => {
            const client = clients.find(c => c.id === invoiceForm.client_id);
            const snapshot = clientPackages.find(p => p.client_id === invoiceForm.client_id);

            return (
              <div className="rounded-xl bg-[#F3ECEE] p-4">
                <p className="text-xs text-[#98747D]">Invoice package</p>
                <p className="mt-1 font-semibold text-[#552632]">
                  {snapshot?.package_name || client?.package}
                </p>
                <p className="mt-1 font-sans tabular-nums text-lg font-semibold text-[#552632]">
                  {money(Number(snapshot?.price ?? client?.agreedPrice ?? 0), snapshot?.currency || client?.currency || "INR")}
                </p>
                <p className="mt-1 text-xs text-[#805E68]">
                  Price will be saved as a historical invoice snapshot.
                </p>
              </div>
            );
          })()}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Billing Period Start"
              type="date"
              required
              value={invoiceForm.billing_period_start}
              onChange={v => setInvoiceForm(prev => ({ ...prev, billing_period_start: v }))}
            />
            <FormField
              label="Billing Period End"
              type="date"
              required
              value={invoiceForm.billing_period_end}
              onChange={v => setInvoiceForm(prev => ({ ...prev, billing_period_end: v }))}
            />
            <FormField
              label="Issue Date"
              type="date"
              required
              value={invoiceForm.issue_date}
              onChange={v => setInvoiceForm(prev => ({ ...prev, issue_date: v }))}
            />
            <FormField
              label="Due Date"
              type="date"
              required
              value={invoiceForm.due_date}
              onChange={v => setInvoiceForm(prev => ({ ...prev, due_date: v }))}
            />
          </div>

          <TextAreaField
            label="Invoice Notes"
            value={invoiceForm.notes}
            onChange={v => setInvoiceForm(prev => ({ ...prev, notes: v }))}
            placeholder="Payment instructions or additional notes..."
          />

          {invoiceMessage && (
            <p className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">
              {invoiceMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[#E8DFE1] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setShowCreateInvoice(false)}
              className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingInvoice || clients.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {savingInvoice && <Loader2 size={16} className="animate-spin" />}
              {savingInvoice ? "Creating..." : "Create Invoice"}
            </button>
          </div>
        </form>
      </div>
    )}

   
{/* INVOICE DETAILS MODAL */}
{selectedInvoice && (
  <div className="fixed inset-0 z-[105] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-5">

    <div className="my-auto flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-2xl">

      {/* HEADER */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#E8DFE1] p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-[#98747D]">
            Invoice Details
          </p>
          <h3 className="mt-1 break-all font-display text-xl font-semibold text-[#552632] sm:text-2xl">
            {selectedInvoice.invoice_number}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedInvoice(null);
            setShowPaymentForm(false);
          }}
          className="ml-3 shrink-0 rounded-xl border border-[#D9CDD1] bg-white p-2"
        >
          <X size={19} />
        </button>
      </div>

      {/* SCROLLABLE CONTENT */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-6">

        {/* INVOICE BASIC DETAILS */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div className="rounded-xl bg-[#F3ECEE] p-4">
            <p className="text-xs text-[#98747D]">Client</p>
            <p className="mt-1 break-words font-semibold text-[#552632]">
              {clients.find(c => c.id === selectedInvoice.client_id)?.name || "Unknown"}
            </p>
            <p className="mt-1 break-all text-xs text-[#98747D]">
              {clients.find(c => c.id === selectedInvoice.client_id)?.email || ""}
            </p>
          </div>

          <div className="rounded-xl bg-[#F3ECEE] p-4">
            <p className="text-xs text-[#98747D]">Package</p>
            <p className="mt-1 font-semibold text-[#552632]">
              {selectedInvoice.package_name}
            </p>
            <p className="mt-1 text-xs text-[#98747D]">
              {selectedInvoice.billing_cycle}
            </p>
          </div>

          <div className="rounded-xl bg-[#F3ECEE] p-4">
            <p className="text-xs text-[#98747D]">Billing Period</p>
            <p className="mt-1 text-sm font-semibold text-[#552632]">
              {formatDate(selectedInvoice.billing_period_start)}
            </p>
            <p className="text-sm text-[#70545D]">
              to {formatDate(selectedInvoice.billing_period_end)}
            </p>
          </div>

          <div className="rounded-xl bg-[#F3ECEE] p-4">
            <p className="text-xs text-[#98747D]">Due Date</p>
            <p className="mt-1 font-semibold text-[#552632]">
              {formatDate(selectedInvoice.due_date)}
            </p>
            <p className="mt-1 text-xs capitalize text-[#98747D]">
              {selectedInvoice.status.replace("_", " ")}
            </p>
          </div>
        </div>

        {/* PAYMENT SUMMARY */}
        {(() => {
          const invoicePayments = payments
            .filter(
              p =>
                p.invoice_id === selectedInvoice.id &&
                p.status === "paid"
            );

          const paidAmount = invoicePayments.reduce(
            (sum, p) => sum + Number(p.amount || 0),
            0
          );

          const outstanding = Math.max(
            0,
            Number(selectedInvoice.package_price) - paidAmount
          );

          return (
            <div className="rounded-2xl border border-[#E1D6D9] bg-white p-4 sm:p-5">
              <h4 className="mb-4 font-semibold text-[#552632]">
                Payment Summary
              </h4>

              <div className="space-y-3">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-[#98747D]">Total Invoice</span>
                  <span className="font-sans tabular-nums font-semibold text-[#552632]">
                    {money(Number(selectedInvoice.package_price), selectedInvoice.currency)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-[#98747D]">Total Paid</span>
                  <span className="font-sans tabular-nums font-semibold text-green-700">
                    {money(paidAmount, selectedInvoice.currency)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-[#EAE1E3] pt-3">
                  <span className="font-semibold text-[#552632]">
                    Outstanding
                  </span>
                  <span className="font-sans tabular-nums text-lg font-bold text-[#963E50]">
                    {money(outstanding, selectedInvoice.currency)}
                  </span>
                </div>
              </div>

              {outstanding > 0 && selectedInvoice.status !== "cancelled" && (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMessage("");
                    setPaymentForm({
                      amount: outstanding.toFixed(2),
                      payment_method: "UPI",
                      transaction_reference: "",
                      payment_date: new Date().toISOString().slice(0, 10),
                      note: "",
                    });
                    setShowPaymentForm(true);
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#552632] px-4 py-3 font-semibold text-white"
                >
                  <Plus size={17} />
                  Record Payment
                </button>
              )}
            </div>
          );
        })()}

        {/* PAYMENT HISTORY */}
        {(() => {
          const invoicePayments = payments
            .filter(p => p.invoice_id === selectedInvoice.id)
            .sort((a, b) =>
              (b.payment_date || "").localeCompare(a.payment_date || "")
            );

          return (
            <div className="rounded-2xl border border-[#E1D6D9] bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-[#552632]">
                    Payment History
                  </h4>
                  <p className="mt-1 text-xs text-[#98747D]">
                    {invoicePayments.length} payment record(s)
                  </p>
                </div>
                <Receipt size={20} className="text-[#963E50]" />
              </div>

              {invoicePayments.length === 0 ? (
                <p className="rounded-xl bg-[#F7F1F2] p-4 text-center text-sm text-[#98747D]">
                  No payments recorded for this invoice yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {invoicePayments.map((payment, index) => (
                    <div
                      key={payment.id}
                      className="rounded-xl border border-[#EAE1E3] bg-[#FBF9F9] p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#552632]">
                            Installment #{invoicePayments.length - index}
                          </p>
                          <p className="mt-1 text-xs text-[#98747D]">
                            {formatDate(payment.payment_date)}
                          </p>
                        </div>

                        <span className="shrink-0 font-sans tabular-nums text-sm font-bold text-green-700">
                          {money(Number(payment.amount), payment.currency || selectedInvoice.currency)}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-[#F0E5E7] px-3 py-1 text-[#702F40]">
                          {payment.payment_method || "Not specified"}
                        </span>
                        <span className="rounded-full bg-[#E7F0E8] px-3 py-1 text-[#416A4A]">
                          {payment.status}
                        </span>
                      </div>

                      {payment.transaction_reference && (
                        <p className="mt-2 break-all text-xs text-[#70545D]">
                          Transaction ID: {payment.transaction_reference}
                        </p>
                      )}

                      {payment.note && (
                        <p className="mt-1 break-words text-xs text-[#98747D]">
                          Note: {payment.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* DOWNLOAD PDF */}
        <button
          type="button"
          onClick={() => {
            const client = clients.find(
              c => c.id === selectedInvoice.client_id
            );

            const invoicePayments = payments.filter(
              p =>
                p.invoice_id === selectedInvoice.id &&
                p.status === "paid"
            );

            const paidAmount = invoicePayments.reduce(
              (sum, p) => sum + Number(p.amount || 0),
              0
            );

            const balance = Math.max(
              0,
              Number(selectedInvoice.package_price) - paidAmount
            );

            const paymentRows = invoicePayments.map(p => `
              <tr>
                <td>${formatDate(p.payment_date)}</td>
                <td>${p.payment_method || "N/A"}</td>
                <td>${p.transaction_reference || "N/A"}</td>
                <td>${money(Number(p.amount), p.currency || selectedInvoice.currency)}</td>
              </tr>
            `).join("");

            const upiId = "ravi.pratap0219@ptaxis";

const showPaymentQR = balance > 0;

const upiLink = `upi://pay?pa=${upiId}&pn=CollabConnect&am=${Number(balance).toFixed(2)}&cu=INR&tn=${selectedInvoice.invoice_number}`;

const qrCodeUrl = showPaymentQR
  ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiLink)}`
  : "";

            const html = `
              <!DOCTYPE html>
              <html>
              <head>
                <title>${selectedInvoice.invoice_number}</title>
                <style>
                  body { font-family: Arial,sans-serif; padding:30px; color:#222; }
                  .header { border-bottom:4px solid #963E50; padding-bottom:20px; }
                  .brand { color:#963E50; font-size:27px; font-weight:bold; }
                  .section { margin-top:25px; }
                  .row { display:flex; justify-content:space-between; gap:15px; padding:12px; background:#f7f1f2; margin:6px 0; }
                  table { width:100%; border-collapse:collapse; margin-top:15px; }
                  th,td { border:1px solid #ddd; padding:9px; text-align:left; font-size:11px; }
                  th { background:#552632; color:white; }
                  .total { font-size:19px; font-weight:bold; color:#552632; }
                  .footer { margin-top:40px; border-top:1px solid #ddd; padding-top:15px; font-size:12px; color:#777; }
                  @media print { body { padding:10px; } }
                </style>
              </head>
              <body>
                <div class="header">
                  <div class="brand">COLLABCONNECT</div>
                  <p>Social Media Management & Digital Growth</p>
                  <h2>INVOICE</h2>
                  <strong>${selectedInvoice.invoice_number}</strong>
                </div>

                <div class="section">
                  <h3>Bill To</h3>
                  <p><strong>${client?.name || "Client"}</strong></p>
                  <p>${client?.email || ""}</p>
                  <p>${client?.business_name || ""}</p>
                </div>

                <div class="section">
                  <div class="row"><span>Package</span><strong>${selectedInvoice.package_name}</strong></div>
                  <div class="row"><span>Billing Period</span><strong>${formatDate(selectedInvoice.billing_period_start)} – ${formatDate(selectedInvoice.billing_period_end)}</strong></div>
                  <div class="row"><span>Issue Date</span><strong>${formatDate(selectedInvoice.issue_date)}</strong></div>
                  <div class="row"><span>Due Date</span><strong>${formatDate(selectedInvoice.due_date)}</strong></div>
                 ${showPaymentQR ? `
  <div class="row">
    <span>UPI ID</span>
    <strong>${upiId}</strong>
  </div>

  <div style="margin-top:25px; text-align:center; padding:20px; border:1px solid #ddd; border-radius:8px;">
    <h3 style="color:#552632;">SCAN & PAY</h3>

    <img
      src="${qrCodeUrl}"
      width="160"
      height="160"
      alt="UPI Payment QR"
    />

    <p style="font-size:12px; color:#555;">
      Scan using any UPI app to pay
    </p>
  </div>
` : ""}
                </div>

                <div class="section">
                  <div class="row"><span>Invoice Total</span><strong>${money(Number(selectedInvoice.package_price), selectedInvoice.currency)}</strong></div>
                  <div class="row"><span>Amount Paid</span><strong>${money(paidAmount, selectedInvoice.currency)}</strong></div>
                  <div class="row total"><span>Balance Due</span><strong>${money(balance, selectedInvoice.currency)}</strong></div>
                </div>

                <div class="section">
                  <h3>Payment History</h3>
                  <table>
                    <thead>
                      <tr><th>Date</th><th>Method</th><th>Reference</th><th>Amount</th></tr>
                    </thead>
                    <tbody>
                      ${paymentRows || '<tr><td colspan="4">No payments recorded.</td></tr>'}
                    </tbody>
                  </table>
                </div>

                <div class="section">
                  <strong>Notes:</strong>
                  <p>${selectedInvoice.notes || "Thank you for choosing CollabConnect."}</p>
                </div>

                <div class="footer">
                  Generated by CollabConnect. Thank you for your business.
                </div>
                <script>window.onload = () => window.print();<\/script>
              </body>
              </html>
            `;

            const printWindow = window.open("", "_blank");

            if (!printWindow) {
              alert("Please allow pop-ups to download the invoice.");
              return;
            }

            printWindow.document.write(html);
            printWindow.document.close();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#552632] bg-white px-5 py-3 text-sm font-semibold text-[#552632]"
        >
          <Download size={17} />
          Download / Print Invoice PDF
        </button>

        {/* SEND EMAIL */}
        <div className="rounded-2xl border border-[#E1D6D9] bg-white p-4">
          <button
            type="button"
            disabled={sendingInvoiceEmail}
            onClick={() => sendInvoiceEmail(selectedInvoice)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {sendingInvoiceEmail ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Mail size={17} />
            )}
            {sendingInvoiceEmail ? "Sending..." : "Send Invoice by Email"}
          </button>

          {emailMessage && (
            <p className="mt-3 break-words rounded-xl bg-[#F3ECEE] p-3 text-sm text-[#702F40]">
              {emailMessage}
            </p>
          )}

          <div className="mt-3 rounded-xl bg-[#F7F1F2] p-3">
            <p className="text-sm font-semibold text-[#552632]">
              Email Delivery Status
            </p>
            <p className="mt-1 text-xs text-[#70545D]">
              Status: {selectedInvoice.email_status || "Not sent"}
            </p>
            {selectedInvoice.email_sent_at && (
              <p className="mt-1 text-xs text-[#70545D]">
                Sent: {formatDate(selectedInvoice.email_sent_at)}
              </p>
            )}
            {selectedInvoice.email_error && (
              <p className="mt-1 break-words text-xs text-red-600">
                Error: {selectedInvoice.email_error}
              </p>
            )}
          </div>
        </div>

        {/* PAYMENT FORM */}
        {showPaymentForm && (
          <form
            onSubmit={async e => {
              e.preventDefault();
              if (savingPayment) return;

              setSavingPayment(true);
              setPaymentMessage("");

              const result = await recordInvoicePayment({
                invoice_id: selectedInvoice.id,
                amount: Number(paymentForm.amount),
                payment_method: paymentForm.payment_method,
                transaction_reference: paymentForm.transaction_reference,
                payment_date: paymentForm.payment_date,
                note: paymentForm.note,
              });

              setPaymentMessage(result.message);
              setSavingPayment(false);

              if (result.success) {
                setShowPaymentForm(false);
                setPaymentForm({
                  amount: "",
                  payment_method: "UPI",
                  transaction_reference: "",
                  payment_date: new Date().toISOString().slice(0, 10),
                  note: "",
                });
              }
            }}
            className="space-y-4 rounded-2xl border border-[#E1D6D9] bg-[#F7F1F2] p-4"
          >
            <div>
              <h4 className="font-semibold text-[#552632]">
                Record Installment
              </h4>
              <p className="mt-1 text-xs text-[#98747D]">
                Record a verified client payment.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#70545D]">
                Payment Amount *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={paymentForm.amount}
                onChange={e =>
                  setPaymentForm(prev => ({
                    ...prev,
                    amount: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                placeholder="Enter amount"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#70545D]">
                Payment Method *
              </label>
              <select
                required
                value={paymentForm.payment_method}
                onChange={e =>
                  setPaymentForm(prev => ({
                    ...prev,
                    payment_method: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="PayPal">PayPal</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#70545D]">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={paymentForm.payment_date}
                onChange={e =>
                  setPaymentForm(prev => ({
                    ...prev,
                    payment_date: e.target.value,
                  }))
                }
                className="box-border min-w-0 max-w-full w-full appearance-none rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#70545D]">
                Transaction Reference
              </label>
              <input
                value={paymentForm.transaction_reference}
                onChange={e =>
                  setPaymentForm(prev => ({
                    ...prev,
                    transaction_reference: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm outline-none"
                placeholder="Transaction ID (optional)"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#70545D]">
                Notes
              </label>
              <textarea
                value={paymentForm.note}
                onChange={e =>
                  setPaymentForm(prev => ({
                    ...prev,
                    note: e.target.value,
                  }))
                }
                rows={2}
                className="w-full rounded-xl border border-[#D9CDD1] bg-white p-3 text-sm outline-none"
                placeholder="Additional payment details..."
              />
            </div>

            {paymentMessage && (
              <p className="break-words rounded-xl bg-white p-3 text-sm text-[#702F40]">
                {paymentMessage}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPaymentForm(false)}
                className="flex-1 rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingPayment}
                className="flex-1 rounded-xl bg-[#552632] px-3 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingPayment ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
        )}

        {/* OTHER INVOICE DETAILS */}
        <div className="space-y-2">
          {[
            ["Issue Date", formatDate(selectedInvoice.issue_date)],
            ["Invoice Notes", selectedInvoice.notes || "No notes"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col gap-1 rounded-xl bg-[#F3ECEE] p-3 sm:flex-row sm:justify-between"
            >
              <span className="text-xs text-[#98747D]">{label}</span>
              <span className="break-words text-sm font-semibold text-[#552632] sm:text-right">
                {value}
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* FOOTER */}
      <div className="shrink-0 border-t border-[#E8DFE1] bg-[#FBF9F9] p-4">
        <button
          type="button"
          onClick={() => {
            setSelectedInvoice(null);
            setShowPaymentForm(false);
          }}
          className="w-full rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#552632]"
        >
          Close Invoice
        </button>
      </div>

    </div>
  </div>
)}
</div>
)}

          
          {/* BUSINESS REPORTS */}
          {activeSection === "Business Reports" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Agency analytics</p>
                  <h2 className="font-display text-3xl font-semibold sm:text-4xl">Business Reports</h2>
                  <p className="mt-2 text-sm text-[#70545D]">Collected payments and recorded expenses, not invoice face value.</p>
                </div>
                <button onClick={() => exportCsv(`collabconnect-financial-report-${new Date().toISOString().slice(0,10)}.csv`, [["Date","Type","Client / Expense","Currency","Amount"], ...paidPayments.map(p => [p.paid_at || p.payment_date || "", "Revenue", clients.find(c => c.id === p.client_id)?.name || "Client", p.currency || "INR", p.amount]), ...expenses.map(e => [e.expense_date, "Expense", e.title, e.currency, e.amount])])} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white"><Download size={17} /> Export CSV</button>
              </section>

              <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Collected Revenue · INR" value={money(revenueByCurrency.INR || 0, "INR")} detail="Verified paid payments" icon={<TrendingUp size={20} />} trend="Cash received" />
                <StatCard title="Collected Revenue · USD" value={money(revenueByCurrency.USD || 0, "USD")} detail="Verified paid payments" icon={<CreditCard size={20} />} trend="International" />
                <StatCard title="Expenses · INR" value={money(expenseByCurrency.INR || 0, "INR")} detail="Recorded expenses" icon={<Wallet size={20} />} trend="Manual + recurring records" />
                <StatCard title="Expenses · USD" value={money(expenseByCurrency.USD || 0, "USD")} detail="Recorded expenses" icon={<Wallet size={20} />} trend="Manual + recurring records" />
              </section>

              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div><h3 className="font-display text-2xl font-semibold">INR Equivalent & Profit</h3><p className="mt-1 text-xs text-[#98747D]">Enter the USD to INR rate to calculate the combined total. Rate is not assumed automatically.</p></div>
                  <label className="text-xs font-semibold text-[#552632]">1 USD = ₹ <input type="number" min="0" step="0.01" value={exchangeRate} onChange={e => setExchangeRate(e.target.value)} placeholder="Enter rate" className="ml-2 w-32 rounded-xl border border-[#D9CDD1] bg-white px-3 py-2 text-sm" /></label>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#F3ECEE] p-4"><p className="text-xs text-[#805E68]">Revenue equivalent</p><p className="mt-2 font-sans tabular-nums text-xl font-semibold text-[#552632]">{money(convertedRevenueINR, "INR")}</p></div>
                  <div className="rounded-xl bg-[#F3ECEE] p-4"><p className="text-xs text-[#805E68]">Expense equivalent</p><p className="mt-2 font-sans tabular-nums text-xl font-semibold text-[#552632]">{money(convertedExpensesINR, "INR")}</p></div>
                  <div className="rounded-xl bg-[#F0E5E7] p-4"><p className="text-xs text-[#805E68]">Estimated profit</p><p className="mt-2 font-sans tabular-nums text-xl font-semibold text-[#552632]">{exchange > 0 ? money(convertedRevenueINR - convertedExpensesINR, "INR") : "Set exchange rate"}</p></div>
                </div>
                <p className="mt-3 text-[11px] text-[#98747D]">Profit is an estimate based only on recorded expenses and paid payment entries. Recurring expenses are not auto-generated; add each occurrence when paid.</p>
              </section>

              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <h3 className="font-display text-2xl font-semibold">Monthly Revenue & Expenses</h3>
                <div className="mt-5 space-y-4">
                  {reportMonths.map(month => {
                    const rev = month.inrRevenue + month.usdRevenue * (exchange > 0 ? exchange : 0);
                    const exp = month.inrExpenses + month.usdExpenses * (exchange > 0 ? exchange : 0);
                    const max = Math.max(1, ...reportMonths.map(m => m.inrRevenue + m.usdRevenue * (exchange > 0 ? exchange : 0)), ...reportMonths.map(m => m.inrExpenses + m.usdExpenses * (exchange > 0 ? exchange : 0)));
                    return <div key={month.key} className="grid grid-cols-[58px_1fr] items-center gap-3"><span className="text-xs font-semibold text-[#805E68]">{month.label}</span><div className="space-y-1"><div className="h-3 overflow-hidden rounded-full bg-[#F0E5E7]"><div className="h-full rounded-full bg-[#7A3548]" style={{ width: `${Math.max(0, rev / max * 100)}%` }} /></div><div className="h-2 overflow-hidden rounded-full bg-[#F0E5E7]"><div className="h-full rounded-full bg-[#B9A18A]" style={{ width: `${Math.max(0, exp / max * 100)}%` }} /></div><p className="text-[10px] text-[#98747D]">Revenue {money(month.inrRevenue,"INR")} / {money(month.usdRevenue,"USD")} · Expenses {money(month.inrExpenses,"INR")} / {money(month.usdExpenses,"USD")}</p></div></div>;
                  })}
                </div>
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#70545D]"><span> <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#7A3548]" /> Revenue</span><span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#B9A18A]" /> Expenses</span></div>
              </section>

              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><h3 className="font-display text-2xl font-semibold">Client-wise Collected Revenue</h3><button onClick={() => exportCsv("collabconnect-client-revenue.csv", [["Client","Email","Currency","Collected Revenue","Paid Transactions"], ...clientRevenueRows.map(r => [r.client.name,r.client.email,r.client.currency,r.revenue,r.paymentCount])])} className="flex items-center gap-2 text-xs font-semibold text-[#702F40]"><Download size={15}/> Export client CSV</button></div>
                <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-wider text-[#805E68]"><tr><th className="p-3">Client</th><th className="p-3">Market currency</th><th className="p-3">Collected</th><th className="p-3">Payments</th></tr></thead><tbody className="divide-y divide-[#EAE1E3]">{clientRevenueRows.map(row=><tr key={row.client.id}><td className="p-3"><p className="font-semibold">{row.client.name}</p><p className="text-xs text-[#98747D]">{row.client.brand}</p></td><td className="p-3">{row.client.currency}</td><td className="p-3 font-semibold">{money(row.revenue,row.client.currency)}</td><td className="p-3">{row.paymentCount}</td></tr>)}</tbody></table></div>
              </section>

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">{editingExpenseId ? "Edit Agency Expense" : "Add Agency Expense"}</h3><form onSubmit={saveExpense} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"><input required value={expenseForm.title} onChange={e=>setExpenseForm(p=>({...p,title:e.target.value}))} placeholder="Expense title" className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><select value={expenseForm.category} onChange={e=>setExpenseForm(p=>({...p,category:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm">{["Software","Marketing","Salary","Freelancer","Internet","Travel","Equipment","Other"].map(v=><option key={v}>{v}</option>)}</select><input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={e=>setExpenseForm(p=>({...p,amount:e.target.value}))} placeholder="Amount" className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><select value={expenseForm.currency} onChange={e=>setExpenseForm(p=>({...p,currency:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option>INR</option><option>USD</option></select><input required type="date" value={expenseForm.expense_date} onChange={e=>setExpenseForm(p=>({...p,expense_date:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><input value={expenseForm.vendor} onChange={e=>setExpenseForm(p=>({...p,vendor:e.target.value}))} placeholder="Vendor (optional)" className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><label className="flex items-center gap-2 text-sm text-[#70545D]"><input type="checkbox" checked={expenseForm.is_recurring} onChange={e=>setExpenseForm(p=>({...p,is_recurring:e.target.checked}))}/> Recurring expense</label>{expenseForm.is_recurring&&<select value={expenseForm.recurring_frequency} onChange={e=>setExpenseForm(p=>({...p,recurring_frequency:e.target.value}))} className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option value="monthly">Monthly</option><option value="yearly">Yearly</option><option value="weekly">Weekly</option></select>}<textarea value={expenseForm.notes} onChange={e=>setExpenseForm(p=>({...p,notes:e.target.value}))} placeholder="Notes" className="rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm sm:col-span-2"/><button disabled={savingExpense} className="rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2">{savingExpense?(editingExpenseId?"Updating...":"Saving..."):(editingExpenseId?"Update Expense":"Save Expense")}</button>{editingExpenseId&&<button type="button" onClick={cancelEditExpense} className="rounded-xl border border-[#D9CDD1] px-4 py-3 text-sm font-semibold text-[#70545D] sm:col-span-2">Cancel Edit</button>}</form>{expenseMessage&&<p className="mt-3 text-xs text-[#702F40]">{expenseMessage}</p>}</div>
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Recent Expenses</h3><div className="mt-4 space-y-3">{expenses.slice(0,8).map(exp=><div key={exp.id} className="flex items-center justify-between gap-3 border-b border-[#EAE1E3] pb-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{exp.title}</p><p className="text-xs text-[#98747D]">{formatDate(exp.expense_date)} · {exp.category}{exp.is_recurring?" · Recurring":""}</p></div><div className="flex shrink-0 items-center gap-3"><p className="font-sans tabular-nums text-sm font-semibold">{money(Number(exp.amount),exp.currency)}</p><button type="button" onClick={()=>startEditExpense(exp)} aria-label={`Edit ${exp.title}`} title="Edit expense" className="rounded-lg p-2 text-[#702F40] hover:bg-[#F1E9EB]"><Pencil size={15}/></button><button type="button" onClick={()=>deleteExpense(exp)} disabled={deletingExpenseId===exp.id} aria-label={`Delete ${exp.title}`} title="Delete expense" className="rounded-lg p-2 text-red-700 hover:bg-red-50 disabled:opacity-50"><Trash2 size={15}/></button></div></div>)}{expenses.length===0&&<p className="text-sm text-[#98747D]">No expenses recorded yet.</p>}</div></div>
              </section>
            </div>
          )}

          {/* CLIENT CRM */}
          {activeSection === "Client CRM" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <section><p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Relationships workspace</p><h2 className="font-display text-3xl font-semibold sm:text-4xl">Client CRM</h2><p className="mt-2 text-sm text-[#70545D]">Track renewals, lifetime value, follow-ups and every manually logged conversation.</p></section>
              <section className="grid grid-cols-1 gap-3 sm:grid-cols-3"><StatCard title="Total Clients" value={String(clients.length)} detail="All client records" icon={<Users size={20}/>} trend="Client base"/><StatCard title="New / No Paid History" value={String(newClientsCount)} detail="No paid transactions recorded" icon={<Plus size={20}/>} trend="Needs first conversion"/><StatCard title="Returning / Paid History" value={String(returningClientsCount)} detail="At least one paid transaction" icon={<History size={20}/>} trend="Existing customers"/></section>
              <section className="grid grid-cols-1 gap-3 sm:grid-cols-3"><StatCard title="India Clients" value={String(indiaClientCount)} detail="INR billing currency" icon={<Users size={20}/>} trend="Domestic"/><StatCard title="International Clients" value={String(internationalClientCount)} detail="Non-INR billing currency" icon={<Users size={20}/>} trend="International"/><StatCard title="No Paid History" value={String(noPaidHistoryCount)} detail="No paid transaction recorded" icon={<Activity size={20}/>} trend="Prospects / unpaid"/></section>
              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Renewal Reminders</h3><div className="mt-4 space-y-2">{businessAlerts.upcomingRenewals.map(client=><div key={client.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3"><div><p className="text-sm font-semibold">{client.name}</p><p className="text-xs text-[#98747D]">{client.brand}</p></div><p className="text-xs font-semibold text-[#702F40]">Expires: {client.expiry}</p></div>)}{businessAlerts.upcomingRenewals.length===0&&<p className="text-sm text-[#98747D]">No client renewals due in the next 30 days.</p>}</div></section>
              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Client Lifetime Value</h3><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-wider text-[#805E68]"><tr><th className="p-3">Client</th><th className="p-3">Currency</th><th className="p-3">Lifetime collected</th></tr></thead><tbody className="divide-y divide-[#EAE1E3]">{clientLifetimeValue.map(row=><tr key={row.client.id}><td className="p-3 font-semibold">{row.client.name}</td><td className="p-3">{row.client.currency}</td><td className="p-3 font-semibold">{money(row.value,row.client.currency)}</td></tr>)}</tbody></table></div></section>
              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Schedule Follow-up</h3><form onSubmit={saveFollowup} className="mt-4 space-y-3"><select required value={followupForm.client_id} onChange={e=>setFollowupForm(p=>({...p,client_id:e.target.value}))} className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option value="">Select client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name} — {c.brand}</option>)}</select><input required value={followupForm.title} onChange={e=>setFollowupForm(p=>({...p,title:e.target.value}))} placeholder="Follow-up title (e.g. Renewal discussion)" className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><div className="grid grid-cols-2 gap-3"><input required type="date" value={followupForm.followup_date} onChange={e=>setFollowupForm(p=>({...p,followup_date:e.target.value}))} className="min-w-0 rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><select value={followupForm.followup_type} onChange={e=>setFollowupForm(p=>({...p,followup_type:e.target.value}))} className="min-w-0 rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option>General</option><option>Renewal</option><option>Payment</option><option>Content</option><option>Feedback</option></select></div><textarea value={followupForm.notes} onChange={e=>setFollowupForm(p=>({...p,notes:e.target.value}))} placeholder="Notes" className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><button disabled={savingFollowup} className="w-full rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{savingFollowup?"Saving...":"Add Follow-up"}</button></form></div>
                <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Log Communication</h3><form onSubmit={saveCommunication} className="mt-4 space-y-3"><select required value={communicationForm.client_id} onChange={e=>setCommunicationForm(p=>({...p,client_id:e.target.value}))} className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option value="">Select client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name} — {c.brand}</option>)}</select><div className="grid grid-cols-2 gap-3"><select value={communicationForm.communication_type} onChange={e=>setCommunicationForm(p=>({...p,communication_type:e.target.value}))} className="min-w-0 rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"><option value="whatsapp">WhatsApp</option><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option><option value="other">Other</option></select><input type="date" value={communicationForm.communication_date} onChange={e=>setCommunicationForm(p=>({...p,communication_date:e.target.value}))} className="min-w-0 rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/></div><input value={communicationForm.subject} onChange={e=>setCommunicationForm(p=>({...p,subject:e.target.value}))} placeholder="Subject (optional)" className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><textarea required value={communicationForm.message} onChange={e=>setCommunicationForm(p=>({...p,message:e.target.value}))} placeholder="Conversation summary / next action" className="w-full rounded-xl border border-[#D9CDD1] bg-white px-3 py-3 text-sm"/><button disabled={savingCommunication} className="w-full rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{savingCommunication?"Saving...":"Save Communication Log"}</button></form></div>
              </section>
              {crmMessage&&<p className="rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">{crmMessage}</p>}
              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Upcoming & Pending Follow-ups</h3><div className="mt-4 space-y-3">{upcomingFollowups.map(item=>{const client=clients.find(c=>c.id===item.client_id);return <div key={item.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[#EAE1E3] bg-white p-4 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-[#98747D]">{client?.name||"Unknown client"} · {item.followup_type} · {formatDate(item.followup_date)}</p>{item.notes&&<p className="mt-1 text-xs text-[#70545D]">{item.notes}</p>}</div><button onClick={()=>completeFollowup(item)} className="rounded-lg border border-[#D9CDD1] px-3 py-2 text-xs font-semibold text-[#552632]">Mark completed</button></div>})}{upcomingFollowups.length===0&&<p className="text-sm text-[#98747D]">No pending follow-ups.</p>}</div></section>
              <section className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm sm:p-7"><h3 className="font-display text-2xl font-semibold">Communication History</h3><div className="mt-4 space-y-3">{communications.slice(0,30).map(item=><div key={item.id} className="rounded-xl border border-[#EAE1E3] bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold">{clients.find(c=>c.id===item.client_id)?.name||"Unknown client"} · {item.communication_type}</p><span className="text-xs text-[#98747D]">{formatDate(item.communication_date)}</span></div>{item.subject&&<p className="mt-1 text-xs font-semibold text-[#805E68]">{item.subject}</p>}<p className="mt-2 whitespace-pre-wrap text-sm text-[#70545D]">{item.message}</p></div>)}{communications.length===0&&<p className="text-sm text-[#98747D]">No communication history logged yet.</p>}</div></section>
            </div>
          )}

          {/* PACKAGE MANAGEMENT */}
          {activeSection === "Packages" && (
            <div className="mx-auto max-w-[1500px] space-y-7 p-4 sm:p-7 lg:p-10">
              <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[#963E50]">Package workspace</p>
                  <h2 className="font-display text-3xl font-semibold sm:text-4xl">Package Management</h2>
                  <p className="mt-2 text-sm text-[#70545D]">Manage your package catalog, client assignments and package history.</p>
                </div>

                <button
                  onClick={() => {
                    setPackageMessage("");
                    setAssignment(emptyAssignment);
                    setShowAssignPackage(true);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white hover:bg-[#702F40]"
                >
                  <Plus size={17} /> Assign Package
                </button>
              </section>

              {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <MiniStat title="Available Packages" value={String(packages.length)} icon={<Package size={18} />} />
                <MiniStat title="Package Assignments" value={String(clientPackages.length)} icon={<Users size={18} />} />
                <MiniStat title="Custom Assignments" value={String(clientPackages.filter((item) => item.is_custom).length)} icon={<Sparkles size={18} />} />
              </section>

              <section>
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Package catalog</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">Available Packages</h3>
                </div>

                {packages.length === 0 ? (
                  <div className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-8 text-center text-sm text-[#98747D]">
                    No packages found in your database.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {packages.map((pkg) => (
                      <div key={pkg.id} className="flex flex-col rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-xl font-semibold text-[#552632]">{pkg.name}</h4>
                          <span className="rounded-full bg-[#F0E1E3] px-3 py-1 text-[10px] font-semibold text-[#702F40]">
                            {pkg.market}
                          </span>
                        </div>

                        <p className="mt-4 font-sans tabular-nums text-3xl font-semibold text-[#552632]">
                          {money(Number(pkg.price || 0), pkg.currency)}
                          <span className="ml-1 text-xs font-normal text-[#98747D]">/ package</span>
                        </p>

                        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#F3ECEE] p-4 text-sm text-[#70545D]">
                          <p>Reels: <b className="text-[#552632]">{pkg.reels_total}</b></p>
                          <p>Posts: <b className="text-[#552632]">{pkg.posts_total}</b></p>
                          <p>Stories: <b className="text-[#552632]">{pkg.stories_total}</b></p>
                          <p>Carousels: <b className="text-[#552632]">{pkg.carousels_total}</b></p>
                        </div>

                        <button
                          onClick={() => {
                            setAssignment({
                              ...emptyAssignment,
                              package_type: "existing",
                              package_id: pkg.id,
                              package_name: pkg.name,
                              price: String(pkg.price || 0),
                              currency: pkg.currency || "INR",
                              reels_total: String(pkg.reels_total || 0),
                              posts_total: String(pkg.posts_total || 0),
                              stories_total: String(pkg.stories_total || 0),
                              carousels_total: String(pkg.carousels_total || 0),
                            });
                            setPackageMessage("");
                            setShowAssignPackage(true);
                          }}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#963E50] bg-white py-3 text-sm font-semibold text-[#702F40] transition hover:bg-[#F8ECEE]"
                        >
                          Assign This Package <ArrowUpRight size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="flex flex-col rounded-2xl border border-dashed border-[#B98A96] bg-[#FBF6F7] p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-xl font-semibold text-[#552632]">Custom Package</h4>
                      <span className="rounded-full bg-[#F0E1E3] px-3 py-1 text-[10px] font-semibold text-[#702F40]">Flexible</span>
                    </div>
                    <p className="mt-4 font-display text-2xl font-semibold text-[#552632]">Set your own price</p>
                    <div className="mt-5 flex-1 rounded-xl bg-[#F3ECEE] p-4 text-sm text-[#70545D]">
                      <p>Reels, posts, stories and carousels</p>
                      <p className="mt-2 text-xs text-[#98747D]">Choose custom deliverables, currency, billing cycle and assignment dates.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAssignment({ ...emptyAssignment, package_type: "custom" });
                        setPackageMessage("");
                        setShowAssignPackage(true);
                      }}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#963E50] bg-white py-3 text-sm font-semibold text-[#702F40] transition hover:bg-[#F8ECEE]"
                    >
                      Assign This Package <ArrowUpRight size={16} />
                    </button>
                  </div>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] shadow-sm">
                <div className="border-b border-[#E8DFE1] p-5 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Assignment records</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">Client Package History</h3>
                  <p className="mt-1 text-xs text-[#98747D]">A record of packages assigned to each client.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-[#F1E9EB] text-[10px] uppercase tracking-[0.12em] text-[#805E68]">
                      <tr>
                        <th className="px-6 py-4">Client</th>
                        <th className="px-5 py-4">Package</th>
                        <th className="px-5 py-4">Price</th>
                        <th className="px-5 py-4">Type</th>
                        <th className="px-5 py-4">Start Date</th>
                        <th className="px-5 py-4">End Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE1E3]">
                      {clientPackages.map((item) => {
                        const client = clients.find((c) => c.id === item.client_id);
                        return (
                          <tr key={item.id} className="hover:bg-[#F7F1F2]">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-[#552632]">{client?.name || "Unknown Client"}</p>
                              <p className="mt-1 text-xs text-[#98747D]">{client?.brand || ""}</p>
                            </td>
                            <td className="px-5 py-4">{item.package_name}</td>
                            <td className="px-5 py-4 font-sans tabular-nums font-semibold">{money(Number(item.price), item.currency)}</td>
                            <td className="px-5 py-4">
                              <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${item.is_custom ? "bg-[#FFF1D9] text-[#93651D]" : "bg-[#E7F0E8] text-[#416A4A]"}`}>
                                {item.is_custom ? "Custom" : "Standard"}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-xs">{formatDate(item.start_date)}</td>
                            <td className="px-5 py-4 text-xs">{formatDate(item.end_date)}</td>
                          </tr>
                        );
                      })}

                      {clientPackages.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-sm text-[#98747D]">
                            No package assignments yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* ASSIGN PACKAGE MODAL */}
              {showAssignPackage && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-3 sm:p-5">
                  <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-7">
                    <div className="mb-6 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#98747D]">Client package setup</p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#552632]">Assign Package</h3>
                        <p className="mt-1 text-sm text-[#70545D]">Choose a catalog package or create a custom package.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAssignPackage(false);
                          setPackageMessage("");
                        }}
                        className="rounded-xl border border-[#E1D6D9] bg-white p-2 text-[#552632]"
                        aria-label="Close modal"
                      >
                        <X size={19} />
                      </button>
                    </div>

                    <form onSubmit={saveClientPackageAssignment} className="space-y-5">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#552632]">Select Client *</label>
                        <select
                          required
                          value={assignment.client_id}
                          onChange={(e) => setAssignment((prev) => ({ ...prev, client_id: e.target.value }))}
                          className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                        >
                          <option value="">Choose a client</option>
                          {clients.map((client) => (
                            <option key={client.id} value={client.id}>
                              {client.name} — {client.brand}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#552632]">Package Type *</label>
                        <select
                          value={assignment.package_type}
                          onChange={(e) => {
                            const type = e.target.value;
                            setAssignment((prev) => ({
                              ...emptyAssignment,
                              client_id: prev.client_id,
                              package_type: type,
                              package_name: type === "custom" ? "Custom Package" : "",
                              currency: prev.currency,
                            }));
                            setPackageMessage("");
                          }}
                          className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                        >
                          <option value="existing">Existing Package</option>
                          <option value="custom">Custom Package</option>
                        </select>
                      </div>

                      {assignment.package_type === "existing" ? (
                        <>
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#552632]">Choose Package *</label>
                            <select
                              required
                              value={assignment.package_id}
                              onChange={(e) => handleAssignmentPackageChange(e.target.value)}
                              className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                            >
                              <option value="">Select package</option>
                              {packages.map((pkg) => (
                                <option key={pkg.id} value={pkg.id}>
                                  {pkg.name} — {money(Number(pkg.price), pkg.currency)}
                                </option>
                              ))}
                            </select>
                          </div>

                          {assignment.package_id ? (
                            <div className="space-y-4 rounded-2xl border border-[#E1D6D9] bg-[#F3ECEE] p-4 sm:p-5">
                              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#98747D]">Selected package details</p>
                                  <h4 className="mt-1 font-display text-2xl font-semibold text-[#552632]">{assignment.package_name}</h4>
                                </div>
                                <p className="text-xl font-semibold text-[#552632]">
                                  {money(Number(assignment.price || 0), assignment.currency)}
                                </p>
                              </div>

                              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {[
                                  ["Reels", assignment.reels_total],
                                  ["Posts", assignment.posts_total],
                                  ["Stories", assignment.stories_total],
                                  ["Carousels", assignment.carousels_total],
                                ].map(([label, value]) => (
                                  <div key={label} className="rounded-xl border border-[#E1D6D9] bg-white p-3">
                                    <p className="text-[10px] text-[#98747D]">{label}</p>
                                    <p className="mt-1 text-lg font-semibold text-[#552632]">{value}</p>
                                  </div>
                                ))}
                              </div>

                              <p className="text-xs text-[#805E68]">
                                Package name, price, currency and deliverables are automatically loaded from your package catalog.
                              </p>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-[#D9CDD1] bg-[#F7F1F2] p-4 text-sm text-[#805E68]">
                              Select a package to automatically load its details.
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#552632]">Custom Package Name *</label>
                            <input
                              required
                              value={assignment.package_name}
                              onChange={(e) => setAssignment((prev) => ({ ...prev, package_name: e.target.value }))}
                              className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                              placeholder="Enter custom package name"
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-2 block text-sm font-semibold text-[#552632]">Agreed Price *</label>
                              <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                value={assignment.price}
                                onChange={(e) => setAssignment((prev) => ({ ...prev, price: e.target.value }))}
                                className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                                placeholder="Enter price"
                              />
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-semibold text-[#552632]">Currency</label>
                              <select
                                value={assignment.currency}
                                onChange={(e) => setAssignment((prev) => ({ ...prev, currency: e.target.value }))}
                                className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                              >
                                <option value="INR">INR (₹)</option>
                                <option value="USD">USD ($)</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#552632]">Monthly Deliverables</label>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                              {[
                                ["Reels", "reels_total"],
                                ["Posts", "posts_total"],
                                ["Stories", "stories_total"],
                                ["Carousels", "carousels_total"],
                              ].map(([label, field]) => (
                                <div key={field}>
                                  <label className="mb-1 block text-xs text-[#98747D]">{label}</label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={assignment[field as keyof typeof assignment] as string}
                                    onChange={(e) => setAssignment((prev) => ({ ...prev, [field]: e.target.value }))}
                                    className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#552632]">Description</label>
                            <textarea
                              rows={2}
                              value={assignment.description}
                              onChange={(e) => setAssignment((prev) => ({ ...prev, description: e.target.value }))}
                              className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                              placeholder="Package description"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-semibold text-[#552632]">Scope of Work</label>
                            <textarea
                              rows={3}
                              value={assignment.scope_of_work}
                              onChange={(e) => setAssignment((prev) => ({ ...prev, scope_of_work: e.target.value }))}
                              className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                              placeholder="Enter services and deliverables included..."
                            />
                          </div>
                        </>
                      )}

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-[#552632]">Billing Cycle</label>
                        <select
                          value={assignment.billing_cycle}
                          onChange={(e) => setAssignment((prev) => ({ ...prev, billing_cycle: e.target.value }))}
                          className="w-full rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                        >
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="half-yearly">Half Yearly</option>
                          <option value="yearly">Yearly</option>
                          <option value="one-time">One Time</option>
                        </select>
                      </div>

                      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
                        <div className="min-w-0">
                          <label className="mb-2 block text-sm font-semibold text-[#552632]">Start Date</label>
                          <input
                            type="date"
                            value={assignment.start_date}
                            onChange={(e) => setAssignment((prev) => ({ ...prev, start_date: e.target.value }))}
                            className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                          />
                        </div>
                        <div className="min-w-0">
                          <label className="mb-2 block text-sm font-semibold text-[#552632]">End Date</label>
                          <input
                            type="date"
                            value={assignment.end_date}
                            onChange={(e) => setAssignment((prev) => ({ ...prev, end_date: e.target.value }))}
                            className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-[#DED1D5] bg-white p-3 text-sm outline-none focus:border-[#963E50]"
                          />
                        </div>
                      </div>

                      {packageMessage && (
                        <p role="alert" className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">
                          {packageMessage}
                        </p>
                      )}

                      <div className="flex flex-col-reverse gap-3 border-t border-[#E8DFE1] pt-5 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAssignPackage(false);
                            setPackageMessage("");
                          }}
                          className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={assigningPackage || clients.length === 0 || (assignment.package_type === "existing" && !assignment.package_id)}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {assigningPackage && <Loader2 size={16} className="animate-spin" />}
                          {assigningPackage ? "Saving..." : "Save Assignment"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* ADD CLIENT MODAL */}
      {showAddClient && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4">
          <div className="my-auto w-full max-w-xl rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98747D]">Client onboarding</p>
                <h3 className="mt-2 font-display text-3xl font-semibold text-[#552632]">Add New Client</h3>
                <p className="mt-1 text-sm text-[#806B72]">Create a client record in your agency database.</p>
              </div>
              <button type="button" onClick={() => setShowAddClient(false)} className="rounded-xl border border-[#E1D6D9] bg-white p-2 text-[#552632]">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Client Name" value={newClient.name} required onChange={(v) => setNewClient({ ...newClient, name: v })} placeholder="Client's full name" />
                <FormField label="Business / Brand Name" value={newClient.business_name} onChange={(v) => setNewClient({ ...newClient, business_name: v })} placeholder="Brand name" />
                <FormField label="Email Address" value={newClient.email} required type="email" onChange={(v) => setNewClient({ ...newClient, email: v })} placeholder="client@example.com" />
                <FormField label="Phone Number" value={newClient.phone} onChange={(v) => setNewClient({ ...newClient, phone: v })} placeholder="Phone number" />
              </div>

              <SelectField label="Market" value={newClient.market} onChange={handleMarketChange}>
                <option value="IN">India (INR ₹)</option>
                <option value="International">International (USD $)</option>
              </SelectField>

              <SelectField label="Package" value={newClient.package_id} required onChange={handlePackageChange}>
                <option value="">Select a package</option>
                {availablePackages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {money(Number(p.price), p.currency)}
                  </option>
                ))}
              </SelectField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label={`Original Package Price (${newClient.currency})`} value={newClient.package_price} required type="number" onChange={(v) => setNewClient({ ...newClient, package_price: v })} placeholder="Original price" />
                <FormField label={`Agreed Monthly Price (${newClient.currency})`} value={newClient.agreed_price} required type="number" onChange={(v) => setNewClient({ ...newClient, agreed_price: v })} placeholder="Final agreed price" />
              </div>

              <FormField label="Discount / Special Pricing Note" value={newClient.discount_note} onChange={(v) => setNewClient({ ...newClient, discount_note: v })} placeholder="Special discount note" />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Service Start Date" value={newClient.start_date} type="date" onChange={(v) => setNewClient({ ...newClient, start_date: v })} />
                <FormField label="Service Expiry Date" value={newClient.expiry_date} type="date" onChange={(v) => setNewClient({ ...newClient, expiry_date: v })} />
              </div>

              <SelectField label="Status" value={newClient.status} onChange={(v) => setNewClient({ ...newClient, status: v })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </SelectField>

              <TextAreaField label="Additional Notes" value={newClient.notes} onChange={(v) => setNewClient({ ...newClient, notes: v })} placeholder="Payment terms, onboarding details or other notes..." />

              {formMessage && (
                <p role="alert" className="break-words rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3 text-sm text-[#702F40]">
                  {formMessage}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowAddClient(false)} className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]">
                  Cancel
                </button>
                <button type="submit" disabled={savingClient || availablePackages.length === 0} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  {savingClient && <Loader2 size={16} className="animate-spin" />}
                  {savingClient ? "Saving Client..." : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CLIENT DETAILS MODAL */}
      {selectedClient && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5">
          <div className="my-auto w-full max-w-2xl rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#A66A78] font-semibold text-white">
                  {initials(selectedClient.name)}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#98747D]">Client profile</p>
                  <h3 className="font-display text-2xl font-semibold text-[#552632]">{selectedClient.name}</h3>
                  <p className="text-sm text-[#98747D]">{selectedClient.brand}</p>
                </div>
              </div>
              <button onClick={() => setSelectedClient(null)} className="rounded-xl border border-[#E1D6D9] bg-white p-2">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 flex justify-end">
              <button onClick={openEditClient} className="flex items-center gap-2 rounded-xl bg-[#552632] px-4 py-2.5 text-sm font-semibold text-white">
                <Pencil size={15} /> Edit Details
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Email", selectedClient.email],
                ["Phone", selectedClient.phone || "Not set"],
                ["Package", selectedClient.package],
                ["Agreed monthly fee", money(selectedClient.agreedPrice, selectedClient.currency)],
                ["Start date", selectedClient.start],
                ["Expiry date", selectedClient.expiry],
                ["Discount", selectedClient.discountNote || "None"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-[#F3ECEE] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#98747D]">{k}</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#552632]">{v}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-[#E1D6D9] bg-white p-4">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#98747D]">
                Update Client Status
              </label>
              <select
                value={selectedClient.status.toLowerCase()}
                disabled={savingStatus}
                onChange={(e) => void updateClientStatus(e.target.value)}
                className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm text-[#321923] outline-none focus:border-[#963E50] disabled:opacity-50"
              >
                <option value="active">Active</option>
                <option value="paused">On Hold</option>
                <option value="inactive">Inactive</option>
                <option value="completed">Completed</option>
              </select>
              {savingStatus && <p className="mt-2 text-xs text-[#98747D]">Updating status...</p>}
              {statusMessage && <p className="mt-2 break-words text-xs text-[#702F40]">{statusMessage}</p>}
            </div>

            <div className="mt-5 rounded-xl border border-[#E1D6D9] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#98747D]">Content progress</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["Reels", selectedClient.reels],
                  ["Stories", selectedClient.stories],
                  ["Static Posts", selectedClient.posts],
                  ["Carousels", selectedClient.carousels],
                ].map(([label, val]) => {
                  const pair = val as [number, number];
                  return (
                    <div key={label as string} className="rounded-lg bg-[#F3ECEE] p-3">
                      <p className="text-xs text-[#805E68]">{label as string}</p>
                      <p className="mt-1 text-lg font-semibold text-[#552632]">{pair[0]} / {pair[1]}</p>
                      <p className="text-[10px] text-[#98747D]">Published / Total</p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-sm text-[#70545D]">
                {selectedClient.completed} published out of {selectedClient.total} package deliverables
              </p>
            </div>

            {selectedClient.notes && (
              <div className="mt-4 rounded-xl bg-[#F3ECEE] p-4">
                <p className="text-xs font-semibold text-[#98747D]">Additional notes</p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{selectedClient.notes}</p>
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                onClick={() => {
                  const clientId = selectedClient.id;
                  setSelectedClient(null);
                  setActiveSection("Content Management");
                  setContentFilterClient(clientId);
                  setContentForm({ ...blankContent, client_id: clientId });
                  setEditingContentId(null);
                  setContentMessage("");
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white"
              >
                <Clapperboard size={16} /> Manage Content
              </button>

              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#D9CDD1] bg-white px-4 py-3 text-sm font-semibold text-[#552632]"
              >
                <KeyRound size={16} /> Manage Login
              </button>

              <button
                onClick={() => setShowDeleteClient(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] px-4 py-3 text-sm font-semibold text-[#963E50]"
              >
                <Trash2 size={16} /> Delete Client
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CLIENT DETAILS MODAL */}
      {showEditClient && selectedClient && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5">
          <form onSubmit={saveClientDetails} className="my-auto w-full max-w-2xl rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div><p className="text-xs uppercase tracking-widest text-[#98747D]">Client profile</p><h3 className="font-display text-2xl font-semibold text-[#552632]">Edit Client Details</h3></div>
              <button type="button" onClick={() => setShowEditClient(false)} className="rounded-xl border border-[#E1D6D9] bg-white p-2"><X size={18} /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {([
                ["Client Name", "name", "text"], ["Business / Brand Name", "business_name", "text"],
                ["Email", "email", "email"], ["Phone", "phone", "tel"],
                ["Package Name", "package_name", "text"], ["Original Package Price", "package_price", "number"],
                ["Agreed Monthly Price", "agreed_price", "number"], ["Currency (INR / USD)", "currency", "text"],
                ["Start Date", "start_date", "date"], ["Expiry Date", "expiry_date", "date"],
                ["Reels Total", "reels_total", "number"], ["Stories Total", "stories_total", "number"],
                ["Static Posts Total", "posts_total", "number"], ["Carousels Total", "carousels_total", "number"],
              ] as const).map(([label, key, type]) => (
                <label key={key} className="block"><span className="mb-1.5 block text-xs font-semibold text-[#805E68]">{label}</span><input type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "1" : undefined} required={key === "name" || key === "email"} value={editClientForm[key]} onChange={(e) => setEditClientForm((prev) => ({ ...prev, [key]: e.target.value }))} className="w-full rounded-xl border border-[#DED1D5] bg-white px-3 py-2.5 text-sm text-[#321923] outline-none focus:border-[#963E50]" /></label>
              ))}
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#805E68]">Client Status</span><select value={editClientForm.status} onChange={(e) => setEditClientForm((prev) => ({ ...prev, status: e.target.value }))} className="w-full rounded-xl border border-[#DED1D5] bg-white px-3 py-2.5 text-sm"><option value="active">Active</option><option value="paused">On Hold</option><option value="inactive">Inactive</option><option value="completed">Completed</option></select></label>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#805E68]">Discount Note</span><input value={editClientForm.discount_note} onChange={(e) => setEditClientForm((prev) => ({ ...prev, discount_note: e.target.value }))} className="w-full rounded-xl border border-[#DED1D5] bg-white px-3 py-2.5 text-sm" /></label>
              <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold text-[#805E68]">Additional Notes</span><textarea rows={3} value={editClientForm.notes} onChange={(e) => setEditClientForm((prev) => ({ ...prev, notes: e.target.value }))} className="w-full rounded-xl border border-[#DED1D5] bg-white px-3 py-2.5 text-sm" /></label>
            </div>
            {editClientMessage && <p className="mt-4 break-words rounded-xl bg-[#F8ECEE] p-3 text-sm text-[#963E50]">{editClientMessage}</p>}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowEditClient(false)} className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#552632]">Cancel</button><button type="submit" disabled={savingEditClient} className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{savingEditClient ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Changes"}</button></div>
          </form>
        </div>
      )}

      {/* CLIENT LOGIN MODAL */}
      {showLoginModal && selectedClient && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#98747D]">Client account</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#552632]">Manage Login</h3>
              </div>
              <button onClick={() => setShowLoginModal(false)} className="rounded-lg border border-[#E1D6D9] bg-white p-2">
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-[#F3ECEE] p-4">
              <p className="text-xs text-[#98747D]">Client</p>
              <p className="mt-1 text-sm font-semibold text-[#552632]">{selectedClient.name}</p>
              <p className="mt-3 text-xs text-[#98747D]">Email</p>
              <p className="mt-1 break-all text-sm font-medium text-[#552632]">{selectedClient.email}</p>
            </div>

            <div className="mt-4 rounded-xl border border-[#E8D6B8] bg-[#FFF7E8] p-4">
              <div className="flex items-start gap-2 text-[#93651D]">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Login creation is not connected yet.</p>
                  <p className="mt-1 text-xs leading-5">
                    A secure Supabase Edge Function is required to create client authentication accounts. This feature will be enabled after backend setup.
                  </p>
                </div>
              </div>
            </div>

            <button onClick={() => setShowLoginModal(false)} className="mt-5 w-full rounded-xl bg-[#552632] px-4 py-3 text-sm font-semibold text-white">
              Close
            </button>
          </div>
        </div>
      )}

      {/* DELETE CLIENT CONFIRMATION */}
      {showDeleteClient && selectedClient && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#FBF9F9] p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8ECEE] text-[#963E50]">
              <ShieldAlert size={23} />
            </div>

            <h3 className="mt-4 font-display text-2xl font-semibold text-[#552632]">
              Delete this client?
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#70545D]">
              You are about to permanently delete <strong>{selectedClient.name}</strong> from your client database.
            </p>

            <div className="mt-4 rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-3">
              <p className="text-xs leading-5 text-[#702F40]">
                This action cannot be undone. Associated content records may also be deleted depending on your database foreign-key rules. Check related payment records before proceeding.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                disabled={deletingClient}
                onClick={() => setShowDeleteClient(false)}
                className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={deletingClient}
                onClick={() => void deleteClient()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#963E50] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deletingClient && <Loader2 size={16} className="animate-spin" />}
                {deletingClient ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONTENT CONFIRMATION */}
      {deleteContentId && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#FBF9F9] p-6 shadow-2xl">
            <h3 className="font-display text-2xl font-semibold text-[#552632]">Delete deliverable?</h3>
            <p className="mt-2 text-sm text-[#70545D]">
              This will permanently remove this content item from the tracker.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleteContentId(null)} className="rounded-xl border border-[#D9CDD1] bg-white px-4 py-2 text-sm">
                Cancel
              </button>
              <button onClick={() => void deleteContent(deleteContentId)} className="rounded-xl bg-[#8B3045] px-4 py-2 text-sm font-semibold text-white">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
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
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block w-full min-w-0 max-w-full box-border appearance-none rounded-xl border border-[#DED1D5] bg-white px-3 py-3 text-sm text-[#321923] outline-none focus:border-[#963E50] focus:ring-2 focus:ring-[#963E50]/10"
        style={{ width: "100%", maxWidth: "100%", minWidth: 0, WebkitAppearance: "none" }}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  required = false,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="w-full min-w-0">
      <label className="mb-2 block text-xs font-semibold text-[#552632]">{label}</label>
      <select
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full min-w-0 rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm text-[#321923] outline-none focus:border-[#963E50]"
      >
        {children}
      </select>
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="w-full min-w-0">
      <label className="mb-2 block text-xs font-semibold text-[#552632]">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block w-full min-w-0 box-border rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#963E50]"
      />
    </div>
  );
}

function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#E5CDD2] bg-[#F8ECEE] p-5 text-sm text-[#702F40] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        <AlertCircle size={19} className="mt-0.5 shrink-0" />
        <span>{message}</span>
      </div>
      <button onClick={onRetry} className="font-semibold underline">Try again</button>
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
        <div className="rounded-xl bg-[#F0E1E3] p-2 text-[#702F40]">{icon}</div>
      </div>
      <p className="mt-4 break-words font-sans tabular-nums text-2xl font-semibold text-[#552632] sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-[#98747D]">{detail}</p>
      <p className="mt-4 flex items-center gap-1 text-[10px] font-medium text-[#66836C]">
        <ArrowUpRight size={13} />{trend}
      </p>
    </div>
  );
}

function MiniStat({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 shadow-sm">
      <div className="rounded-xl bg-[#F0E1E3] p-3 text-[#702F40]">{icon}</div>
      <div className="min-w-0">
        <p className="text-xl font-semibold text-[#552632]">{value}</p>
        <p className="text-[11px] text-[#98747D]">{title}</p>
      </div>
    </div>
  );
}
