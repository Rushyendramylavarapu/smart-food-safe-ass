import React, { useState, useMemo } from "react";
import {
  Search, Plus, Paperclip, Send, CheckCircle2, Clock3, RefreshCw,
  ChevronRight, ChevronDown, ArrowLeft, X, MessageSquareText,
  ShieldCheck, Building2, FileText, ChevronLeft
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS — food-safety / enterprise QA visual system
--------------------------------------------------------- */
const C = {
  primary: "#0E4A40",
  primaryDark: "#093A32",
  accent: "#1B6B5F",
  accentSoft: "#E7F0EE",
  bg: "#F5F7F6",
  surface: "#FFFFFF",
  border: "#E1E6E3",
  borderStrong: "#CBD3CF",
  text: "#16211D",
  textMuted: "#5C6A63",
  textFaint: "#8B968F",
  amber: "#B4650A",
  amberBg: "#FCF0DD",
  amberBorder: "#F0D6A8",
  blue: "#1F5FA8",
  blueBg: "#E7F0FB",
  blueBorder: "#BFD8F2",
  green: "#1E7A45",
  greenBg: "#E5F4EA",
  greenBorder: "#BEE2CB",
};

const FONT_STACK =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_STACK = "'JetBrains Mono', 'Courier New', monospace";

/* ---------------------------------------------------------
   MOCK DATA
--------------------------------------------------------- */
const SUPPLIERS = [
  { id: "SUP-1042", name: "Golden Valley Farms", category: "Dairy", lastQuery: "Allergen Declaration", lastDate: "Aug 6, 2026", status: "pending" },
  { id: "SUP-2231", name: "Pacific Rim Spices Co.", category: "Spices & Seasonings", lastQuery: "Certificate of Analysis", lastDate: "Aug 4, 2026", status: "progress" },
  { id: "SUP-0871", name: "Meadowbrook Poultry", category: "Meat & Poultry", lastQuery: "Ingredient Safety Data", lastDate: "Jul 29, 2026", status: "resolved" },
  { id: "SUP-1655", name: "Northshore Seafood Ltd.", category: "Seafood", lastQuery: "Allergen Declaration", lastDate: "Aug 9, 2026", status: "progress" },
  { id: "SUP-3390", name: "Sunfield Grain Mill", category: "Grains & Cereals", lastQuery: "Organic Certificate", lastDate: "Jul 22, 2026", status: "resolved" },
  { id: "SUP-1178", name: "Alpine Dairy Co-op", category: "Dairy", lastQuery: "Ingredient Safety Data", lastDate: "Aug 8, 2026", status: "pending" },
  { id: "SUP-2984", name: "Coastal Bay Packaging", category: "Packaging", lastQuery: "Material Compliance", lastDate: "Jul 18, 2026", status: "resolved" },
];

const CATEGORIES = ["All categories", "Dairy", "Spices & Seasonings", "Meat & Poultry", "Seafood", "Grains & Cereals", "Packaging"];
const QUERY_CATEGORIES = ["Allergen", "Certificate", "Ingredient Safety", "Other"];

const TIMELINE_STEPS = ["Query Raised", "Sent to Supplier", "Supplier Responded", "QA Review", "Resolved"];

const SAMPLE_QUERY = {
  refId: "QRY-2026-0731",
  supplier: SUPPLIERS[3],
  category: "Allergen",
  subject: "Confirm cross-contact risk for tree nuts on Line 3",
  details:
    "Please confirm whether Line 3 (breaded shrimp) shares equipment with any tree-nut-containing products, and provide the current allergen control plan for that line.",
  currentStepIndex: 3,
  status: "progress",
  raisedOn: "Aug 9, 2026",
  history: [
    { author: "You (QA Team)", role: "QA Manager", date: "Aug 9, 2026 · 9:12 AM", text: "Query raised and routed to supplier quality contact for allergen cross-contact confirmation on Line 3." },
    { author: "System", role: "Automated", date: "Aug 9, 2026 · 9:13 AM", text: "Notification sent to Northshore Seafood Ltd. quality contact." },
    { author: "Priya Nair", role: "Northshore Seafood — QA Lead", date: "Aug 10, 2026 · 2:47 PM", text: "Line 3 does not process tree nuts. Shared equipment is limited to Line 1 (coating station). Attaching updated allergen matrix for review." },
  ],
};

/* ---------------------------------------------------------
   SHARED UI PRIMITIVES
--------------------------------------------------------- */
const STATUS_MAP = {
  pending: { label: "Pending", color: C.amber, bg: C.amberBg, border: C.amberBorder, Icon: Clock3 },
  progress: { label: "In Progress", color: C.blue, bg: C.blueBg, border: C.blueBorder, Icon: RefreshCw },
  resolved: { label: "Resolved", color: C.green, bg: C.greenBg, border: C.greenBorder, Icon: CheckCircle2 },
};

function StatusStamp({ status, size = "md" }) {
  const s = STATUS_MAP[status];
  const dims = size === "lg" ? 15 : size === "sm" ? 12 : 13;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: size === "lg" ? "8px 16px" : "5px 11px",
        borderRadius: 999,
        background: s.bg,
        border: `1.5px dashed ${s.border}`,
        color: s.color,
        fontWeight: 700,
        fontSize: dims,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
      }}
    >
      <s.Icon size={size === "lg" ? 16 : 13} strokeWidth={2.5} />
      {s.label}
    </span>
  );
}

function TopNav({ screen, setScreen, onNewQuery }) {
  const steps = [
    { id: "list", n: 1, label: "Supplier List" },
    { id: "raise", n: 2, label: "Raise Query" },
    { id: "status", n: 3, label: "Query Status" },
  ];
  return (
    <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34, height: 34, borderRadius: 9, background: C.primary,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <ShieldCheck size={19} color="#fff" strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15.5, color: C.text, letterSpacing: "-0.01em" }}>
                SupplyQA
              </div>
              <div style={{ fontSize: 10.5, color: C.textFaint, fontFamily: MONO_STACK, letterSpacing: "0.03em" }}>
                SUPPLIER QUERY MODULE
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 2 }}>
            {steps.map((s) => {
              const active = screen === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setScreen(s.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "8px 14px", borderRadius: 8, border: "none",
                    background: active ? C.accentSoft : "transparent",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      width: 18, height: 18, borderRadius: "50%",
                      background: active ? C.primary : C.border,
                      color: active ? "#fff" : C.textMuted,
                      fontSize: 10.5, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: MONO_STACK,
                    }}
                  >
                    {s.n}
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: active ? 700 : 500, color: active ? C.primary : C.textMuted }}>
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={onNewQuery}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: C.primary, color: "#fff", border: "none",
              padding: "9px 16px", borderRadius: 8, fontSize: 13, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <Plus size={15} strokeWidth={2.5} />
            Raise Query
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   SCREEN 1 — SUPPLIER LIST
--------------------------------------------------------- */
function SupplierListScreen({ onSelectSupplier }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return SUPPLIERS.filter((s) => {
      const matchesQ = s.name.toLowerCase().includes(q.toLowerCase()) || s.id.toLowerCase().includes(q.toLowerCase());
      const matchesCat = category === "All categories" || s.category === category;
      const matchesStatus = statusFilter === "all" || s.status === statusFilter;
      return matchesQ && matchesCat && matchesStatus;
    });
  }, [q, category, statusFilter]);

  const statusFilters = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "progress", label: "In Progress" },
    { id: "resolved", label: "Resolved" },
  ];

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "32px 28px 64px" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.accent, letterSpacing: "0.08em", marginBottom: 6 }}>
          STEP 1 OF 3
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.01em" }}>
          Suppliers
        </h1>
        <p style={{ fontSize: 14, color: C.textMuted, marginTop: 6 }}>
          Find a supplier to review their query history or raise a new question.
        </p>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search size={16} color={C.textFaint} style={{ position: "absolute", left: 12, top: 11 }} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by supplier name or ID"
            style={{
              width: "100%", padding: "10px 12px 10px 36px", borderRadius: 9,
              border: `1px solid ${C.border}`, fontSize: 13.5, background: C.surface,
              color: C.text, outline: "none", boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ position: "relative" }}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              appearance: "none", padding: "10px 34px 10px 14px", borderRadius: 9,
              border: `1px solid ${C.border}`, fontSize: 13.5, background: C.surface,
              color: C.text, outline: "none", cursor: "pointer",
            }}
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown size={14} color={C.textFaint} style={{ position: "absolute", right: 12, top: 13, pointerEvents: "none" }} />
        </div>
      </div>

      {/* Status filter chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {statusFilters.map((f) => {
          const active = statusFilter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              style={{
                padding: "6px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 600,
                border: `1px solid ${active ? C.primary : C.border}`,
                background: active ? C.primary : C.surface,
                color: active ? "#fff" : C.textMuted,
                cursor: "pointer",
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Supplier cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((s) => (
          <div
            key={s.id}
            style={{
              background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12,
              padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
              gap: 16, flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 260, flex: "1 1 260px" }}>
              <div
                style={{
                  width: 42, height: 42, borderRadius: 10, background: C.accentSoft,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}
              >
                <Building2 size={19} color={C.primary} strokeWidth={2} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: C.text }}>{s.name}</div>
                <div style={{ fontSize: 12, color: C.textFaint, fontFamily: MONO_STACK, marginTop: 2 }}>
                  {s.id} · {s.category}
                </div>
              </div>
            </div>

            <div style={{ minWidth: 200 }}>
              <div style={{ fontSize: 11, color: C.textFaint, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Last query
              </div>
              <div style={{ fontSize: 13, color: C.text, marginTop: 3 }}>
                {s.lastQuery} <span style={{ color: C.textFaint }}>· {s.lastDate}</span>
              </div>
            </div>

            <StatusStamp status={s.status} />

            <button
              onClick={() => onSelectSupplier(s, "raise")}
              style={{
                display: "flex", alignItems: "center", gap: 6, background: C.primary, color: "#fff",
                border: "none", padding: "9px 14px", borderRadius: 8, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
              }}
            >
              Raise Query <ChevronRight size={14} />
            </button>
            <button
              onClick={() => onSelectSupplier(s, "status")}
              style={{
                background: "transparent", color: C.accent, border: `1px solid ${C.border}`,
                padding: "9px 14px", borderRadius: 8, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              View status
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px 0", color: C.textFaint, fontSize: 13.5 }}>
            No suppliers match your search. Try a different name or filter.
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   SCREEN 2 — RAISE NEW QUERY
--------------------------------------------------------- */
function RaiseQueryScreen({ preselected, onBack, onSubmitted }) {
  const [supplierId, setSupplierId] = useState(preselected ? preselected.id : "");
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [fileName, setFileName] = useState(null);

  const canSubmit = supplierId && category && subject.trim() && details.trim();

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 28px 64px" }}>
      <button
        onClick={onBack}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.textMuted, fontSize: 13, cursor: "pointer", padding: 0, marginBottom: 18 }}
      >
        <ArrowLeft size={15} /> Back to suppliers
      </button>

      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.accent, letterSpacing: "0.08em", marginBottom: 6 }}>
          STEP 2 OF 3
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.01em" }}>
          Raise a new query
        </h1>
        <p style={{ fontSize: 14, color: C.textMuted, marginTop: 6 }}>
          Send a structured question to a supplier. They'll be notified and the response is tracked automatically.
        </p>
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
        <Field label="Supplier">
          <div style={{ position: "relative" }}>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              style={selectStyle}
            >
              <option value="">Select a supplier</option>
              {SUPPLIERS.map((s) => (
                <option key={s.id} value={s.id}>{s.name} — {s.id}</option>
              ))}
            </select>
            <ChevronDown size={14} color={C.textFaint} style={{ position: "absolute", right: 14, top: 15, pointerEvents: "none" }} />
          </div>
        </Field>

        <Field label="Query category">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {QUERY_CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  style={{
                    padding: "9px 16px", borderRadius: 9, fontSize: 13, fontWeight: 600,
                    border: `1.5px solid ${active ? C.primary : C.border}`,
                    background: active ? C.accentSoft : C.surface,
                    color: active ? C.primary : C.textMuted,
                    cursor: "pointer",
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Subject">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Confirm allergen cross-contact risk on Line 3"
            style={inputStyle}
          />
        </Field>

        <Field label="Question / details">
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={5}
            placeholder="Describe exactly what you need confirmed or documented. Reference batch numbers, lines, or certificates where relevant."
            style={{ ...inputStyle, resize: "vertical", fontFamily: FONT_STACK, lineHeight: 1.5 }}
          />
        </Field>

        <Field label="Attachment (optional)">
          <label
            style={{
              display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
              border: `1.5px dashed ${C.border}`, borderRadius: 10, cursor: "pointer",
              color: C.textMuted, fontSize: 13,
            }}
          >
            <Paperclip size={16} color={C.accent} />
            {fileName ? fileName : "Attach a spec sheet, photo, or certificate"}
            <input
              type="file"
              style={{ display: "none" }}
              onChange={(e) => setFileName(e.target.files[0]?.name || null)}
            />
          </label>
        </Field>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22, borderTop: `1px solid ${C.border}`, paddingTop: 18 }}>
          <button
            onClick={onBack}
            style={{ padding: "10px 18px", borderRadius: 9, border: `1px solid ${C.border}`, background: "transparent", color: C.textMuted, fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}
          >
            Cancel
          </button>
          <button
            disabled={!canSubmit}
            onClick={() =>
              onSubmitted({
                supplier: SUPPLIERS.find((s) => s.id === supplierId),
                category,
                subject,
                details,
                fileName,
              })
            }
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 9,
              border: "none", background: canSubmit ? C.primary : C.border,
              color: canSubmit ? "#fff" : C.textFaint, fontSize: 13.5, fontWeight: 700,
              cursor: canSubmit ? "pointer" : "not-allowed",
            }}
          >
            <Send size={14} /> Submit Query
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: C.text, marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "11px 14px", borderRadius: 9, border: `1px solid ${C.border}`,
  fontSize: 13.5, color: C.text, outline: "none", boxSizing: "border-box", background: C.bg,
};
const selectStyle = { ...inputStyle, appearance: "none", cursor: "pointer", background: C.bg };

/* ---------------------------------------------------------
   SCREEN 3 — QUERY STATUS
--------------------------------------------------------- */
function todayLabel() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function nowLabel() {
  return new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function buildQueryFromSubmission(submission) {
  const refSuffix = Math.floor(1000 + Math.random() * 9000);
  return {
    refId: `QRY-2026-${refSuffix}`,
    supplier: submission.supplier,
    category: submission.category,
    subject: submission.subject,
    details: submission.details,
    fileName: submission.fileName,
    currentStepIndex: 1, // Query Raised -> Sent to Supplier
    status: "pending",
    raisedOn: todayLabel(),
    history: [
      {
        author: "You (QA Team)",
        role: "QA Manager",
        date: nowLabel(),
        text: `Query raised: "${submission.subject}". Routed to ${submission.supplier.name} for response.`,
      },
      {
        author: "System",
        role: "Automated",
        date: nowLabel(),
        text: `Notification sent to ${submission.supplier.name} quality contact.`,
      },
    ],
  };
}

function QueryStatusScreen({ supplier, submission, onBack }) {
  const initialQuery = submission
    ? buildQueryFromSubmission(submission)
    : { ...SAMPLE_QUERY, supplier: supplier || SAMPLE_QUERY.supplier };

  const [query, setQuery] = useState(initialQuery);
  const [replyOpen, setReplyOpen] = useState(false);
  const [reply, setReply] = useState("");

  const handleSendReply = () => {
    if (!reply.trim()) return;
    setQuery((q) => {
      const nextStepIndex = Math.min(q.currentStepIndex + 1, TIMELINE_STEPS.length - 1);
      return {
        ...q,
        currentStepIndex: Math.max(nextStepIndex, q.currentStepIndex),
        status: q.status === "pending" ? "progress" : q.status,
        history: [
          ...q.history,
          { author: "You (QA Team)", role: "QA Manager", date: nowLabel(), text: reply.trim() },
        ],
      };
    });
    setReply("");
    setReplyOpen(false);
  };

  const handleCloseQuery = () => {
    setQuery((q) => ({
      ...q,
      currentStepIndex: TIMELINE_STEPS.length - 1,
      status: "resolved",
      history: [
        ...q.history,
        { author: "You (QA Team)", role: "QA Manager", date: nowLabel(), text: "Query reviewed and closed. No further action required." },
      ],
    }));
  };

  const isResolved = query.status === "resolved";

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "32px 28px 64px" }}>
      <button
        onClick={onBack}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.textMuted, fontSize: 13, cursor: "pointer", padding: 0, marginBottom: 18 }}
      >
        <ArrowLeft size={15} /> Back to suppliers
      </button>

      <div style={{ fontSize: 11, fontWeight: 700, color: C.accent, letterSpacing: "0.08em", marginBottom: 6 }}>
        STEP 3 OF 3
      </div>

      {/* Header card */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 22, marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ fontSize: 11, fontFamily: MONO_STACK, color: C.textFaint, marginBottom: 6 }}>
              {query.refId}
            </div>
            <h1 style={{ fontSize: 21, fontWeight: 800, color: C.text, margin: 0, letterSpacing: "-0.01em" }}>
              {query.subject}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, color: C.textMuted, fontSize: 13 }}>
              <Building2 size={14} />
              {query.supplier.name}
              <span style={{ color: C.border }}>|</span>
              <span style={{ fontFamily: MONO_STACK, fontSize: 11.5 }}>{query.supplier.id}</span>
              <span style={{ color: C.border }}>|</span>
              {query.category}
            </div>
          </div>
          <StatusStamp status={query.status} size="lg" />
        </div>

        <div style={{ marginTop: 16, padding: 14, background: C.bg, borderRadius: 10, fontSize: 13.5, color: C.text, lineHeight: 1.6 }}>
          {query.details}
        </div>
        {query.fileName && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 12, color: C.accent }}>
            <Paperclip size={13} /> {query.fileName}
          </div>
        )}
        <div style={{ marginTop: 10, fontSize: 12, color: C.textFaint }}>Raised on {query.raisedOn}</div>
      </div>

      {/* Timeline */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 20 }}>Progress</div>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          {TIMELINE_STEPS.map((step, i) => {
            const done = i < query.currentStepIndex;
            const current = i === query.currentStepIndex;
            const isLast = i === TIMELINE_STEPS.length - 1;
            const nodeColor = done || current ? C.primary : C.border;
            return (
              <div key={step} style={{ display: "flex", alignItems: "center", flex: isLast ? "0 0 auto" : 1 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 96 }}>
                  <div
                    style={{
                      width: 30, height: 30, borderRadius: "50%",
                      border: `2.5px ${current ? "solid" : "solid"} ${nodeColor}`,
                      background: done ? C.primary : current ? C.accentSoft : C.surface,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {done ? (
                      <CheckCircle2 size={15} color="#fff" strokeWidth={2.5} />
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 700, color: current ? C.primary : C.textFaint, fontFamily: MONO_STACK }}>
                        {i + 1}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: 11.5, fontWeight: current ? 700 : 500,
                      color: done || current ? C.text : C.textFaint,
                      textAlign: "center", marginTop: 8, lineHeight: 1.3,
                    }}
                  >
                    {step}
                  </div>
                </div>
                {!isLast && (
                  <div style={{ height: 2.5, flex: 1, background: done ? C.primary : C.border, marginTop: -22, minWidth: 12 }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* History */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 12, display: "flex", alignItems: "center", gap: 7 }}>
          <MessageSquareText size={15} color={C.accent} /> Response history
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {query.history.map((h, i) => (
            <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: C.text }}>
                  {h.author} <span style={{ fontWeight: 500, color: C.textFaint, fontSize: 12 }}>· {h.role}</span>
                </div>
                <div style={{ fontSize: 11.5, color: C.textFaint, fontFamily: MONO_STACK }}>{h.date}</div>
              </div>
              <div style={{ fontSize: 13.5, color: C.text, marginTop: 8, lineHeight: 1.6 }}>{h.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      {replyOpen ? (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: C.text, marginBottom: 8 }}>Reply to supplier</div>
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            placeholder="Write your follow-up or acknowledgement..."
            style={{ ...inputStyle, resize: "vertical", fontFamily: FONT_STACK, lineHeight: 1.5, background: C.bg }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
            <button onClick={() => { setReplyOpen(false); setReply(""); }} style={{ padding: "9px 16px", borderRadius: 9, border: `1px solid ${C.border}`, background: "transparent", color: C.textMuted, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Cancel
            </button>
            <button
              disabled={!reply.trim()}
              onClick={handleSendReply}
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 9, border: "none", background: reply.trim() ? C.primary : C.border, color: reply.trim() ? "#fff" : C.textFaint, fontSize: 13, fontWeight: 700, cursor: reply.trim() ? "pointer" : "not-allowed" }}
            >
              <Send size={13} /> Send reply
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setReplyOpen(true)}
            disabled={isResolved}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: 9, border: "none", background: isResolved ? C.border : C.primary, color: isResolved ? C.textFaint : "#fff", fontSize: 13.5, fontWeight: 700, cursor: isResolved ? "not-allowed" : "pointer" }}
          >
            <MessageSquareText size={14} /> Reply
          </button>
          <button
            onClick={handleCloseQuery}
            disabled={isResolved}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: 9, border: `1px solid ${C.border}`, background: "transparent", color: isResolved ? C.textFaint : C.textMuted, fontSize: 13.5, fontWeight: 600, cursor: isResolved ? "not-allowed" : "pointer" }}
          >
            <CheckCircle2 size={14} /> {isResolved ? "Query closed" : "Close Query"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   ROOT APP
--------------------------------------------------------- */
export default function App() {
  const [screen, setScreen] = useState("list");
  const [activeSupplier, setActiveSupplier] = useState(null);
  const [lastSubmission, setLastSubmission] = useState(null);

  const goToScreen = (supplier, target) => {
    setActiveSupplier(supplier);
    if (target !== "status") setLastSubmission(null);
    setScreen(target);
  };

  const handleQuerySubmitted = (submission) => {
    setLastSubmission(submission);
    setActiveSupplier(submission.supplier);
    setScreen("status");
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: FONT_STACK }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { border-color: ${C.primary} !important; box-shadow: 0 0 0 3px ${C.accentSoft}; }
        button:hover { opacity: 0.92; }
      `}</style>

      <TopNav screen={screen} setScreen={setScreen} onNewQuery={() => goToScreen(null, "raise")} />

      {screen === "list" && <SupplierListScreen onSelectSupplier={goToScreen} />}
      {screen === "raise" && (
        <RaiseQueryScreen
          preselected={activeSupplier}
          onBack={() => setScreen("list")}
          onSubmitted={handleQuerySubmitted}
        />
      )}
      {screen === "status" && (
        <QueryStatusScreen
          key={lastSubmission ? lastSubmission.subject + lastSubmission.supplier.id : "sample"}
          supplier={activeSupplier}
          submission={lastSubmission}
          onBack={() => setScreen("list")}
        />
      )}
    </div>
  );
}
