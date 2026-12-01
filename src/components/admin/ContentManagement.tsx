
import { useEffect, useMemo, useState } from "react";
import { createClient as createSupabaseClient } from "../../lib/supabase/client";
import {
  Plus,
  RefreshCw,
  Loader2,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

type ClientOption = {
  id: string;
  name: string;
  brand: string;
};

type ContentItem = {
  id: string;
  client_id: string;
  title: string;
  content_type: string;
  status: string;
  due_date: string | null;
  published_at: string | null;
  content_url: string | null;
  platform: string | null;
};

const labels: Record<string, string> = {
  reel: "Reel",
  story: "Story",
  post: "Static Post",
  carousel: "Carousel",
};

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(error.message);
  }

  return String(error || "Something went wrong.");
}

export function ContentManagement({
  clients,
  onRefresh,
}: {
  clients: ClientOption[];
  onRefresh: () => void | Promise<void>;
}) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [clientFilter, setClientFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [draft, setDraft] = useState({
    client_id: "",
    title: "",
    content_type: "reel",
    due_date: "",
    platform: "Instagram",
    content_url: "",
  });

  async function loadItems() {
    setLoading(true);
    setError("");

    try {
      const supabase = createSupabaseClient() as any;

      const { data, error: queryError } = await supabase
        .from("content_items")
        .select(
          "id,client_id,title,content_type,status,due_date,published_at,content_url,platform"
        )
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setItems((data || []) as ContentItem[]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadItems();
  }, []);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      const matchesClient =
        clientFilter === "all" ||
        item.client_id === clientFilter;

      const matchesType =
        typeFilter === "all" ||
        item.content_type === typeFilter;

      return matchesClient && matchesType;
    });
  }, [items, clientFilter, typeFilter]);

  const published = items.filter(
    (item) => item.status === "completed"
  ).length;

  const inProgress = items.filter(
    (item) => item.status === "in_progress"
  ).length;

  const pending = items.filter(
    (item) => item.status === "pending"
  ).length;

  async function addContent(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!draft.client_id || !draft.title.trim()) {
      setError("Select a client and enter a content title.");
      return;
    }

    setSaving(true);

    try {
      const supabase = createSupabaseClient() as any;

      const { error: insertError } = await supabase
        .from("content_items")
        .insert({
          client_id: draft.client_id,
          title: draft.title.trim(),
          content_type: draft.content_type,
          status: "pending",
          due_date: draft.due_date || null,
          platform: draft.platform.trim() || null,
          content_url: draft.content_url.trim() || null,
        });

      if (insertError) throw insertError;

      setDraft({
        client_id: "",
        title: "",
        content_type: "reel",
        due_date: "",
        platform: "Instagram",
        content_url: "",
      });

      setShowForm(false);
      setMessage("Deliverable added successfully.");

      await loadItems();
      await onRefresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(
    item: ContentItem,
    status: string
  ) {
    setError("");
    setMessage("");

    const now = new Date().toISOString();

    try {
      const supabase = createSupabaseClient() as any;

      const { error: updateError } = await supabase
        .from("content_items")
        .update({
          status,
          published_at:
            status === "completed"
              ? item.published_at || now
              : null,
          completed_at:
            status === "completed" ? now : null,
          updated_at: now,
        })
        .eq("id", item.id);

      if (updateError) throw updateError;

      setMessage(
        status === "completed"
          ? "Content marked as Published."
          : "Content status updated."
      );

      await loadItems();
      await onRefresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function deleteContent(item: ContentItem) {
    const confirmed = window.confirm(
      `Delete "${item.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const supabase = createSupabaseClient() as any;

      const { error: deleteError } = await supabase
        .from("content_items")
        .delete()
        .eq("id", item.id);

      if (deleteError) throw deleteError;

      setMessage("Deliverable deleted.");

      await loadItems();
      await onRefresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-7 lg:p-10">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#963E50]">
            Agency Operations
          </p>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Content Management
          </h2>
          <p className="mt-2 text-sm text-[#70545D]">
            Manage deliverables and track publishing progress.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void loadItems()}
            className="flex items-center gap-2 rounded-xl border border-[#D9CDD1] bg-white px-4 py-3 text-sm text-[#552632]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setMessage("");
              setShowForm(true);
            }}
            disabled={clients.length === 0}
            className="flex items-center gap-2 rounded-xl bg-[#552632] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Plus size={17} />
            Add Deliverable
          </button>
        </div>
      </section>

      {error && (
        <div className="flex gap-2 rounded-xl border border-[#E5CDD2] bg-[#F8ECEE] p-4 text-sm text-[#702F40]">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex gap-2 rounded-xl border border-[#D5E5D7] bg-[#EDF5EE] p-4 text-sm text-[#416A4A]">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <section className="grid grid-cols-3 gap-3">
        {[
          ["Published", published],
          ["In Progress", inProgress],
          ["Pending", pending],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4"
          >
            <p className="text-xs text-[#98747D]">{label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#552632]">
              {value}
            </p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9] p-4 sm:flex-row">
        <select
          value={clientFilter}
          onChange={(event) => setClientFilter(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[#D9CDD1] bg-white px-4 py-3 text-sm"
        >
          <option value="all">All Clients</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name} — {client.brand}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[#D9CDD1] bg-white px-4 py-3 text-sm"
        >
          <option value="all">All Content Types</option>
          <option value="reel">Reels</option>
          <option value="story">Stories</option>
          <option value="post">Static Posts</option>
          <option value="carousel">Carousels</option>
        </select>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E1D6D9] bg-[#FBF9F9]">
        <div className="border-b border-[#E8DFE1] p-5">
          <h3 className="font-display text-2xl font-semibold">
            Deliverables
          </h3>
          <p className="mt-1 text-xs text-[#98747D]">
            {visibleItems.length} content items
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#98747D]">
            <Loader2 className="mr-2 inline animate-spin" size={18} />
            Loading content...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#98747D]">
            No deliverables found.
          </div>
        ) : (
          <div className="divide-y divide-[#EAE1E3]">
            {visibleItems.map((item) => {
              const client = clients.find(
                (entry) => entry.id === item.client_id
              );

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#321923]">
                        {item.title}
                      </p>
                      <span className="rounded-full bg-[#F0E1E3] px-2.5 py-1 text-[10px] font-semibold text-[#702F40]">
                        {labels[item.content_type] || item.content_type}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#98747D]">
                      {client?.name || "Unknown Client"} ·{" "}
                      {client?.brand || ""}
                    </p>

                    <p className="mt-1 text-xs text-[#98747D]">
                      {item.status === "completed"
                        ? `Published ${
                            item.published_at
                              ? new Date(item.published_at).toLocaleDateString("en-IN")
                              : ""
                          }`
                        : item.due_date
                          ? `Due ${item.due_date}`
                          : "No due date"}
                    </p>

                    {item.content_url && (
                      <a
                        href={item.content_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-xs text-[#963E50] underline"
                      >
                        Open content link
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(event) =>
                        void updateStatus(item, event.target.value)
                      }
                      className="min-w-0 flex-1 rounded-xl border border-[#D9CDD1] bg-white px-3 py-2.5 text-xs sm:w-40"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Published</option>
                    </select>

                    <button
                      onClick={() => void deleteContent(item)}
                      className="rounded-xl border border-[#E5CDD2] bg-white p-2.5 text-[#963E50]"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/40 p-3">
          <div className="my-auto w-full max-w-xl rounded-3xl border border-[#E1D6D9] bg-[#FBF9F9] p-5 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#98747D]">
                  Content Planning
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold text-[#552632]">
                  Add Deliverable
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-[#E1D6D9] bg-white px-3 py-2 text-sm"
              >
                Close
              </button>
            </div>

            <form onSubmit={addContent} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#552632]">
                  Client
                </label>
                <select
                  required
                  value={draft.client_id}
                  onChange={(event) =>
                    setDraft({ ...draft, client_id: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm"
                >
                  <option value="">Select Client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} — {client.brand}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#552632]">
                  Content Title
                </label>
                <input
                  required
                  value={draft.title}
                  onChange={(event) =>
                    setDraft({ ...draft, title: event.target.value })
                  }
                  placeholder="Example: Reel 01 — Introduction"
                  className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#552632]">
                    Content Type
                  </label>
                  <select
                    value={draft.content_type}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        content_type: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm"
                  >
                    <option value="reel">Reel</option>
                    <option value="story">Story</option>
                    <option value="post">Static Post</option>
                    <option value="carousel">Carousel</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#552632]">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={draft.due_date}
                    onChange={(event) =>
                      setDraft({ ...draft, due_date: event.target.value })
                    }
                    className="w-full min-w-0 rounded-xl border border-[#DED1D5] bg-white px-3 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#552632]">
                  Platform
                </label>
                <input
                  value={draft.platform}
                  onChange={(event) =>
                    setDraft({ ...draft, platform: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#552632]">
                  Published Content URL (optional)
                </label>
                <input
                  type="url"
                  value={draft.content_url}
                  onChange={(event) =>
                    setDraft({ ...draft, content_url: event.target.value })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full rounded-xl border border-[#DED1D5] bg-white px-4 py-3 text-sm"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-[#D9CDD1] bg-white px-5 py-3 text-sm font-semibold text-[#70545D]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#552632] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  {saving ? "Saving..." : "Save Deliverable"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
