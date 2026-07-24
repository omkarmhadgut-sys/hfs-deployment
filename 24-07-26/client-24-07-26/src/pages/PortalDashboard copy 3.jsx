import { useEffect, useMemo, useState } from "react";
import {
  Download,
  Filter,
  RefreshCw,
  CheckCircle2,
  Clock,
  Hand,
  BarChart3,
  Loader2,
} from "lucide-react";
import DashboardCards from "../components/dashboard/DashboardCards";
import AvailableCasesTable from "../components/tables/AvailableCasesTable";
import { pulledCases as initialPulledCases } from "../data/pulledCases";
import { auditLogs as initialAuditLogs } from "../data/auditLogs";
import {
  getAvailableCases,
  getMyWorklist,
  pullCase,
} from "@/api/manualPull.service";
import Pagination from "@/components/common/Pagination";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

/* ─── Page meta ──────────────────────────────────────────────────────────── */
const pageConfig = {
  dashboard: {
    title: "Dashboard",
    subtitle:
      "Monitor loan disbursement cases and manual authorization activities",
  },
  manualPull: {
    title: "Available Cases",
    subtitle: "Cases available for manual pull before bot processing completes",
  },
  myPulledCases: {
    title: "My Pulled Cases",
    subtitle: "Cases currently assigned for manual processing",
  },
  audit: {
    title: "Audit Logs",
    subtitle: "Track all manual pull and authorization activities",
  },
};

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const formattedDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

/* ─── Page header ────────────────────────────────────────────────────────── */
function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">
          {title}
        </h1>
        <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

/* ─── Ghost action button ────────────────────────────────────────────────── */
function ActionButton({
  icon: Icon,
  children,
  onClick,
  loading = false,
  variant = "secondary",
}) {
  const base =
    "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1 disabled:opacity-50";
  const variants = {
    primary: "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-500",
    secondary: "border-border bg-surface text-text-primary hover:bg-surface-2",
  };
  return (
    <button
      className={`${base} ${variants[variant]}`}
      onClick={onClick}
      disabled={loading}
    >
      {loading ? (
        <Loader2 size={15} className="animate-spin" />
      ) : (
        Icon && <Icon size={15} />
      )}
      {children}
    </button>
  );
}

/* ─── Pulled cases table ─────────────────────────────────────────────────── */
function PulledCasesTable({
  data,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
}) {
  const columns = [
    { key: "Loan_No", label: "Loan No", mono: true },
    { key: "unassigned_status", label: "Unassigned Stage" },
    { key: "created_by", label: "Pulled By" },
    { key: "user_requested_at", label: "User Requested At", date: true },
    {
      key: "ready_for_unassigned_at",
      label: "Ready for Unassign At",
      date: true,
    },
    { key: "unassigned_at", label: "Unassigned At", date: true },
    { key: "Remark", label: "Remark" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-sm font-semibold text-text-primary">
          My Pulled Cases
        </h2>
        <p className="mt-0.5 text-xs text-text-muted">
          {total ?? data.length} cases in your worklist
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted"
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-16 text-center text-sm text-text-muted"
                >
                  No pulled cases yet.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-surface-2/60 transition-colors duration-100"
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={`whitespace-nowrap px-4 py-3 ${
                        c.mono
                          ? "font-mono font-semibold text-text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      {c.date
                        ? formattedDate(item[c.key])
                        : (item[c.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        total={total}
        limit={limit}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}

/* ─── Audit table ────────────────────────────────────────────────────────── */
function AuditTable({ data }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="border-b border-border px-6 py-4">
        <h2 className="text-sm font-semibold text-text-primary">Audit Logs</h2>
        <p className="mt-0.5 text-xs text-text-muted">
          {data.length} recorded actions
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2">
              {["Loan No", "Action", "User", "Date"].map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((item, i) => (
              <tr
                key={i}
                className="hover:bg-surface-2/60 transition-colors duration-100"
              >
                <td className="px-4 py-3 font-mono font-semibold text-text-primary">
                  {item.Loan_No}
                </td>
                <td className="px-4 py-3 text-text-secondary">{item.Action}</td>
                <td className="px-4 py-3 text-text-secondary">{item.User}</td>
                <td className="px-4 py-3 text-text-muted text-xs">
                  {item.Date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Main page component ────────────────────────────────────────────────── */
export default function PortalDashboard({ page = "dashboard" }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pulledCases, setPulledCases] = useState(initialPulledCases);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pullingLoan, setPullingLoan] = useState(null);

  const navigate = useNavigate();

  /* Stats derived from cases list */
  const stats = useMemo(
    () => ({
      total: totalRecords,
      botCompleted: cases.filter(
        (c) => c.Processing_Status === "Completed" && !c.manualPull,
      ).length,
      manualCompleted: cases.filter(
        (c) =>
          c.Processing_Status === "Completed" &&
          c?.manualPull?.unassigned_status?.toLowerCase() === "unassigned",
      ).length,
      pendingHandover: cases.filter(
        (c) => c.Processing_Status === "In Progress" && c.manualPull,
      ).length,
      availableForPull: cases.filter(
        (c) => c.Processing_Status === "In Progress" && !c.manualPull,
      ).length,
    }),
    [cases, totalRecords],
  );

  const availableCases = useMemo(
    () => cases.filter((c) => c.Bot_Status !== "Completed"),
    [cases],
  );

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPageNo(1);
  };

  const handleManualPull = async (loanNumber) => {
    try {
      setPullingLoan(loanNumber);
      await pullCase({ case_id: loanNumber });
      toast.success("Case claimed", {
        description: `Loan ${loanNumber} added to your worklist.`,
        action: {
          label: "View Worklist",
          onClick: () => navigate("/my-pulled-cases"),
        },
      });
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error("Could not claim case", {
        description: error?.response?.data?.message || "Please try again.",
      });
    } finally {
      setPullingLoan(null);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      if (page === "manualPull") {
        const res = await getAvailableCases({ page: pageNo, limit: pageSize });
        setCases(res.data.data.data);
        setTotalRecords(res.data.data.total);
      }
      if (page === "myPulledCases") {
        const res = await getMyWorklist({ page: pageNo, limit: pageSize });
        setPulledCases(res.data.data.data);
        setTotalRecords(res.data.data.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, pageNo, pageSize]);

  const config = pageConfig[page] || pageConfig.dashboard;

  /* ── manualPull view ── */
  if (page === "manualPull") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle} />

        <div className="mb-6">
          <DashboardCards stats={stats} />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-text-muted">
            Showing cases eligible for manual claim
          </p>
          <ActionButton icon={Filter}>Filter</ActionButton>
        </div>

        <AvailableCasesTable
          data={cases}
          onPull={handleManualPull}
          page={pageNo}
          total={totalRecords}
          limit={pageSize}
          onPageChange={setPageNo}
          onPageSizeChange={handlePageSizeChange}
          pullingLoan={pullingLoan}
        />
      </>
    );
  }

  /* ── myPulledCases view ── */
  if (page === "myPulledCases") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle} />
        <PulledCasesTable
          data={pulledCases}
          page={pageNo}
          total={totalRecords}
          limit={pageSize}
          onPageChange={setPageNo}
          onPageSizeChange={handlePageSizeChange}
        />
      </>
    );
  }

  /* ── audit view ── */
  if (page === "audit") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle}>
          <ActionButton icon={Download}>Export CSV</ActionButton>
        </PageHeader>
        <AuditTable data={auditLogs} />
      </>
    );
  }

  /* ── default dashboard view ── */
  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} />
      <div className="mb-6">
        <DashboardCards stats={stats} />
      </div>
      <AvailableCasesTable
        data={availableCases}
        onPull={handleManualPull}
        pullingLoan={pullingLoan}
      />
    </>
  );
}
