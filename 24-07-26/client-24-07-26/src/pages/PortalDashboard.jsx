import { useEffect, useMemo, useState } from "react";
import { RefreshCw, UserCheck, Search, Filter, X, Download } from "lucide-react";
import DashboardCards from "../components/dashboard/DashboardCards";
import AvailableCasesTable from "../components/tables/AvailableCasesTable";
import { pulledCases as initialPulledCases } from "../data/pulledCases";
import {
  getArchiveCases,
  getAvailableCases,
  getMyWorklist,
  getProcessingStages,
  pullCase,
} from "@/api/manualPull.service";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import Pagination from "@/components/common/Pagination";
import ArchiveMainProcessing from "@/components/tables/ArchiveMainProcessing";
import { Button } from "@/components/ui/button";
import { exportDataToExcel } from "@/utils/excelExport";

const pageConfig = {
  dashboard: {
    title: "Dashboard",
    subtitle:
      "Monitor analytical automated loan metrics and routing protocols.",
  },
  manualPull: {
    title: "Available Base Registry",
    subtitle:
      "Intercept pipeline automation models before dynamic system closeouts.",
  },
  "archive-cases": {
    title: "Archive",
    subtitle: "Historical Loan Processing Records.",
  },
  myPulledCases: {
    title: "Manually Pulled Cases",
    subtitle:
      "Active manually managed loan processing files under user record.",
  },
  audit: {
    title: "Compliance Audit Trail",
    subtitle:
      "Historical sequence records matching administrative pulling protocols.",
  },
};

const cardLabels = {
  total: "Total Cases",
  completed: "Completed Cases",
  unassigned: "Manually Pulled Cases",
  available: "Requested For Pull",
  inProgress: "In Progress",
};

const formattedDateDB = (date) => {
  if (!date) return null;

  let dateStr = String(date).trim();

  if (!dateStr.includes("T")) {
    dateStr = dateStr.replace(" ", "T");
  }

  if (!dateStr.endsWith("Z") && !dateStr.includes("+")) {
    dateStr += "Z";
  }

  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
};

function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-500 leading-relaxed">
          {subtitle}
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  children,
  variant = "secondary",
  onClick,
}) {
  const variants = {
    primary:
      "bg-indigo-600 text-white hover:bg-indigo-700 border-transparent shadow-sm",
    secondary:
      "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-xs",
  };

  return (
    <button
      onClick={onClick}
      className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-all duration-200 ${variants[variant]}`}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}

function PulledCasesTable({
  data,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  filters,
  setFilters,
  onApplyFilters,
  onClearFilters,
  onExport,
  exporting = false,
}) {
  const hasActiveFilters =
    filters?.loanNo ||
    filters?.createdBy ||
    filters?.fromDate ||
    filters?.toDate;

  return (
    <div className="space-y-4 antialiased">
      {/* Search & Filters Bar for Manually Pulled Cases */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <Filter className="h-4 w-4 text-indigo-600" />
            <span>Pulled Cases Search & Filters</span>
          </div>

          <div className="flex items-center gap-2">
            {onExport && (
              <Button
                onClick={onExport}
                disabled={exporting}
                variant="outline"
                size="sm"
                className="h-8 text-xs text-emerald-700 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100 hover:text-emerald-800 transition-colors flex items-center gap-1.5 font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? "Exporting..." : "Export Excel"}
              </Button>
            )}

            {hasActiveFilters && (
              <Button
                onClick={onClearFilters}
                variant="outline"
                size="sm"
                className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Loan No Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search Loan Number..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={filters?.loanNo || ""}
              onChange={(e) =>
                setFilters?.({ ...filters, loanNo: e.target.value })
              }
              onKeyDown={(e) => e.key === "Enter" && onApplyFilters?.()}
            />
          </div>

          {/* Pulled By Filter */}
          <div className="relative">
            <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Filter Pulled By..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={filters?.createdBy || ""}
              onChange={(e) =>
                setFilters?.({ ...filters, createdBy: e.target.value })
              }
              onKeyDown={(e) => e.key === "Enter" && onApplyFilters?.()}
            />
          </div>

          {/* From Date Filter (Unassigned Time) */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 shrink-0">
              From:
            </span>
            <input
              type="date"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters?.fromDate || ""}
              onChange={(e) =>
                setFilters?.({ ...filters, fromDate: e.target.value })
              }
            />
          </div>

          {/* To Date Filter (Unassigned Time) */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 shrink-0">
              To:
            </span>
            <input
              type="date"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={filters?.toDate || ""}
              onChange={(e) =>
                setFilters?.({ ...filters, toDate: e.target.value })
              }
            />
            <Button
              onClick={onApplyFilters}
              size="sm"
              className="bg-indigo-600 text-white hover:bg-indigo-700 h-8 shrink-0 px-3 text-xs"
            >
              Apply
            </Button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-4 px-3 min-w-[100px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Loan ID
                </th>
                <th className="py-4 px-3 min-w-[180px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Unassigned Status
                </th>
                <th className="py-4 px-3 min-w-[120px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Pulled By
                </th>
                <th className="py-4 px-3 min-w-[160px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Request Time
                </th>
                <th className="py-4 px-3 min-w-[185px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Ready for Unassignment
                </th>
                <th className="py-4 px-3 min-w-[160px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Unassigned Time
                </th>
                <th className="py-4 px-3 min-w-[120px] text-xs font-bold text-slate-500 uppercase tracking-wider">
                  System Remarks
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-slate-400 text-sm font-medium"
                  >
                    No manually pulled cases match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr
                    key={item.id || item.Loan_No}
                    className="hover:bg-slate-50/50 transition"
                  >
                    <td className="py-4 px-3 min-w-[100px] font-semibold text-indigo-600">
                      {item.Loan_No}
                    </td>
                    <td className="py-4 px-3 min-w-[180px]">
                      <span className="text-slate-700 capitalize">
                        {item.unassigned_status}
                      </span>
                    </td>
                    <td className="py-4 px-3 min-w-[120px] text-slate-600 font-medium">
                      <span className="flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                        {item.created_by}
                      </span>
                    </td>
                    <td className="py-4 px-3 min-w-[160px] text-slate-500">
                      {formattedDateDB(item.user_requested_at)}
                    </td>
                    <td className="py-4 px-3 min-w-[185px] text-slate-500">
                      {formattedDateDB(item.ready_for_unassigned_at) || "-"}
                    </td>
                    <td className="py-4 px-3 min-w-[160px] text-slate-500">
                      {formattedDateDB(item.unassigned_at) || "-"}
                    </td>
                    <td className="py-4 px-3 min-w-[120px] text-slate-600 italic max-w-xs truncate">
                      {item.Remark || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/30">
          <Pagination
            page={page}
            total={total}
            limit={limit}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      </div>
    </div>
  );
}

export default function PortalDashboard({ page = "dashboard" }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [pulledCases, setPulledCases] = useState(initialPulledCases);
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pullingLoan, setPullingLoan] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [clearFilter, setClearFilter] = useState(false);
  const [stages, setStages] = useState([]);
  const [activeCard, setActiveCard] = useState(null);
  const navigate = useNavigate();

  // Archive filters
  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
    processingStage: "",
    botStatus: "",
    processingStatus: "",
  });
  const [sortConfig, setSortConfig] = useState({
    sortBy: "Record_Insertion_Date",
    sortOrder: "DESC",
  });

  // Available Cases filters
  const [availableFilters, setAvailableFilters] = useState({
    loanNo: "",
    processingStage: "",
    botStatus: "",
    processingStatus: "",
  });

  // Pulled Cases filters
  const [pulledFilters, setPulledFilters] = useState({
    loanNo: "",
    createdBy: "",
    fromDate: "",
    toDate: "",
  });

  // Fetch unique processing stages on mount
  useEffect(() => {
    getProcessingStages()
      .then((res) => {
        if (res?.data?.data) {
          setStages(res.data.data);
        }
      })
      .catch((err) => console.error("Failed to load stages:", err));
  }, []);

  const stats = useMemo(() => {
    const botCompleted = cases.filter(
      (item) => item.Processing_Status === "Completed" && !item.manualPull
    ).length;
    const manualCompleted = cases.filter(
      (item) =>
        item.Processing_Status === "Completed" &&
        item?.manualPull?.unassigned_status?.toLowerCase() === "unassigned"
    ).length;
    const completed = cases.filter(
      (item) => item.Bot_Status === "Completed"
    ).length;
    const unassigned = cases.filter(
      (item) =>
        item?.manualPull?.unassigned_status?.toLowerCase() === "unassigned"
    ).length;
    const pendingHandover = cases.filter(
      (item) => item.Processing_Status === "In Progress" && item.manualPull
    ).length;
    const available = cases.filter(
      (item) =>
        (item.Processing_Status === "In Progress" ||
          item.Processing_Status === null) &&
        item.manualPull
    ).length;
    const inProgress = cases.filter(
      (item) =>
        item.Processing_Status === "In Progress" ||
        item.Processing_Status === null
    ).length;

    return {
      total: totalRecords,
      botCompleted,
      manualCompleted,
      pendingHandover,
      completed,
      available,
      inProgress,
      unassigned,
    };
  }, [cases, totalRecords]);

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPageNo(1);
  };

  const handleManualPull = async (loanNumber) => {
    try {
      setPullingLoan(loanNumber);
      await pullCase({ case_id: loanNumber });
      toast.success("Case Transferred Successfully", {
        description: `Loan reference ${loanNumber} is locked into your file system.`,
      });
      await loadData();
    } catch (error) {
      toast.error("Allocation Failed", {
        description:
          error?.response?.data?.message ||
          "Operational lock error encountered.",
      });
    } finally {
      setPullingLoan(null);
    }
  };

  const loadData = async (overrideFilters = null) => {
    try {
      setLoading(true);
      const currentAvailFilters = overrideFilters || availableFilters;

      if (page === "manualPull" || page === "dashboard") {
        const casesRes = await getAvailableCases({
          page: pageNo,
          limit: pageSize,
          loanNo: currentAvailFilters.loanNo || undefined,
          processingStage: currentAvailFilters.processingStage || undefined,
          botStatus: currentAvailFilters.botStatus || undefined,
          processingStatus: currentAvailFilters.processingStatus || undefined,
        });
        setCases(casesRes.data.data.data);
        setTotalRecords(casesRes.data.data.total);
      }
      if (page === "myPulledCases") {
        const response = await getMyWorklist({
          page: pageNo,
          limit: pageSize,
          loanNo: pulledFilters.loanNo || undefined,
          createdBy: pulledFilters.createdBy || undefined,
          fromDate: pulledFilters.fromDate || undefined,
          toDate: pulledFilters.toDate || undefined,
        });
        setPulledCases(response.data.data.data);
        setTotalRecords(response.data.data.total);
      }
      if (page === "archive-cases") {
        const casesRes = await getArchiveCases({
          page: pageNo,
          limit: pageSize,
          search: searchTerm || undefined,
          fromDate: filters.fromDate || undefined,
          toDate: filters.toDate || undefined,
          processingStage: filters.processingStage || undefined,
          botStatus: filters.botStatus || undefined,
          processingStatus: filters.processingStatus || undefined,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
        });
        setCases(casesRes.data.data.data);
        setTotalRecords(casesRes.data.data.total);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setClearFilter(false);
    }
  };

  const handleExportAvailableCases = async () => {
    try {
      setExporting(true);
      toast.info("Fetching filtered Available Cases for export...");
      const casesRes = await getAvailableCases({
        page: 1,
        limit: 100000,
        loanNo: availableFilters.loanNo || undefined,
        processingStage: availableFilters.processingStage || undefined,
        botStatus: availableFilters.botStatus || undefined,
        processingStatus: availableFilters.processingStatus || undefined,
      });

      const exportRows = (casesRes?.data?.data?.data || []).map((item) => ({
        "Loan No": item.Loan_No || "—",
        Product: item.Product || "—",
        Scheme: item.Scheme || "—",
        "Processing Stage": item.Processing_Stage || "—",
        "Bot Status": item.Bot_Status || "—",
        "Processing Status": item.Processing_Status || "—",
        TAT: item.TAT || "—",
        "Pulled By": item.manualPull?.created_by || "—",
        "Unassigned Status": item.manualPull?.unassigned_status || "—",
        Remarks: item.Remarks || "—",
      }));

      if (exportRows.length === 0) {
        toast.warning("No records match the selected criteria for export.");
        return;
      }

      exportDataToExcel(exportRows, "Available_Queue_Cases", "Available Cases");
      toast.success(`Exported ${exportRows.length} Available Cases to Excel.`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export Available Cases.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportPulledCases = async () => {
    try {
      setExporting(true);
      toast.info("Fetching filtered Pulled Cases for export...");
      const response = await getMyWorklist({
        page: 1,
        limit: 100000,
        loanNo: pulledFilters.loanNo || undefined,
        createdBy: pulledFilters.createdBy || undefined,
        fromDate: pulledFilters.fromDate || undefined,
        toDate: pulledFilters.toDate || undefined,
      });

      const exportRows = (response?.data?.data?.data || []).map((item) => ({
        "Loan ID": item.Loan_No || item.case_id || "—",
        "Unassigned Status": item.unassigned_status || "—",
        "Pulled By": item.created_by || "—",
        "Request Time": formattedDateDB(item.user_requested_at) || "—",
        "Ready for Unassignment": formattedDateDB(item.ready_for_unassigned_at) || "—",
        "Unassigned Time": formattedDateDB(item.unassigned_at) || "—",
        "System Remarks": item.Remark || "—",
      }));

      if (exportRows.length === 0) {
        toast.warning("No records match the selected criteria for export.");
        return;
      }

      exportDataToExcel(exportRows, "Manually_Pulled_Cases", "Pulled Cases");
      toast.success(`Exported ${exportRows.length} Pulled Cases to Excel.`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export Pulled Cases.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportArchiveCases = async () => {
    try {
      setExporting(true);
      toast.info("Fetching filtered Archive Cases for export...");
      const casesRes = await getArchiveCases({
        page: 1,
        limit: 100000,
        search: searchTerm || undefined,
        fromDate: filters.fromDate || undefined,
        toDate: filters.toDate || undefined,
        processingStage: filters.processingStage || undefined,
        botStatus: filters.botStatus || undefined,
        processingStatus: filters.processingStatus || undefined,
        sortBy: sortConfig.sortBy,
        sortOrder: sortConfig.sortOrder,
      });

      const exportRows = (casesRes?.data?.data?.data || []).map((item) => ({
        "Loan No": item.Loan_No || "—",
        "Customer Name": item.Customer_Name || "—",
        Product: item.Product || "—",
        Scheme: item.Scheme || "—",
        "Processing Stage": item.Processing_Stage || "—",
        "Bot Status": item.Bot_Status || "—",
        "Processing Status": item.Processing_Status || "—",
        TAT: item.TAT || "—",
        "Record Insertion Date": formattedDateDB(item.Record_Insertion_Date) || "—",
        "Record Completion Date": formattedDateDB(item.Record_Completion_Date) || "—",
        "Pulled By": item.manualPull?.created_by || "—",
      }));

      if (exportRows.length === 0) {
        toast.warning("No records match the selected criteria for export.");
        return;
      }

      exportDataToExcel(exportRows, "Archive_Cases", "Archive Cases");
      toast.success(`Exported ${exportRows.length} Archive Cases to Excel.`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export Archive Cases.");
    } finally {
      setExporting(false);
    }
  };

  const handleCardClick = (cardKey) => {
    if (activeCard === cardKey) {
      // Toggle off
      setActiveCard(null);
      clearAvailableFilters();
      return;
    }

    setActiveCard(cardKey);
    let nextFilters = {
      loanNo: "",
      processingStage: "",
      botStatus: "",
      processingStatus: "",
    };

    if (cardKey === "completed") {
      nextFilters.botStatus = "Completed";
    } else if (cardKey === "inProgress") {
      nextFilters.botStatus = "In Progress";
    } else if (cardKey === "unassigned") {
      nextFilters.processingStatus = "Completed";
    } else if (cardKey === "available") {
      nextFilters.processingStatus = "In Progress";
    } else if (cardKey === "total") {
      nextFilters = {
        loanNo: "",
        processingStage: "",
        botStatus: "",
        processingStatus: "",
      };
      setActiveCard(null);
    }

    setAvailableFilters(nextFilters);
    setPageNo(1);
    loadData(nextFilters);
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setActiveCard(null);
    setFilters({
      fromDate: "",
      toDate: "",
      processingStage: "",
      botStatus: "",
      processingStatus: "",
    });
    setSortConfig({ sortBy: "Record_Insertion_Date", sortOrder: "DESC" });
    setClearFilter(true);
  };

  const clearAvailableFilters = () => {
    setActiveCard(null);
    const resetFilters = {
      loanNo: "",
      processingStage: "",
      botStatus: "",
      processingStatus: "",
    };
    setAvailableFilters(resetFilters);
    setPageNo(1);
    getAvailableCases({ page: 1, limit: pageSize }).then((res) => {
      setCases(res.data.data.data);
      setTotalRecords(res.data.data.total);
    });
  };

  const clearPulledFilters = () => {
    const resetFilters = {
      loanNo: "",
      createdBy: "",
      fromDate: "",
      toDate: "",
    };
    setPulledFilters(resetFilters);
    setPageNo(1);
    getMyWorklist({ page: 1, limit: pageSize }).then((res) => {
      setPulledCases(res.data.data.data);
      setTotalRecords(res.data.data.total);
    });
  };

  useEffect(() => {
    loadData();
  }, [page, pageNo, pageSize, clearFilter]);

  const config = pageConfig[page] || pageConfig.dashboard;

  return (
    <div className="min-h-screen bg-slate-50/50 p-1 space-y-2 antialiased">
      <PageHeader title={config.title} subtitle={config.subtitle}>
        <ActionButton icon={RefreshCw} variant="secondary" onClick={() => loadData()} />
      </PageHeader>

      {(page === "dashboard" || page === "manualPull") && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <DashboardCards
            stats={stats}
            activeCard={activeCard}
            onCardClick={handleCardClick}
          />
        </div>
      )}

      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3 bg-white rounded-xl border border-slate-200">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-500">
            Updating application registry state...
          </p>
        </div>
      ) : (
        <>
          {page === "myPulledCases" ? (
            <PulledCasesTable
              data={pulledCases}
              page={pageNo}
              total={totalRecords}
              limit={pageSize}
              onPageChange={setPageNo}
              onPageSizeChange={handlePageSizeChange}
              filters={pulledFilters}
              setFilters={setPulledFilters}
              onApplyFilters={() => loadData()}
              onClearFilters={clearPulledFilters}
              onExport={handleExportPulledCases}
              exporting={exporting}
            />
          ) : page === "archive-cases" ? (
            <ArchiveMainProcessing
              data={cases}
              onPull={handleManualPull}
              page={pageNo}
              total={totalRecords}
              limit={pageSize}
              onPageChange={setPageNo}
              onPageSizeChange={handlePageSizeChange}
              pullingLoan={pullingLoan}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              cases={cases}
              setCases={setCases}
              loadData={() => loadData()}
              stages={stages}
              filters={filters}
              setFilters={setFilters}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
              clearAllFilters={clearAllFilters}
              onExport={handleExportArchiveCases}
              exporting={exporting}
            />
          ) : (
            <AvailableCasesTable
              data={cases}
              onPull={handleManualPull}
              page={pageNo}
              total={totalRecords}
              limit={pageSize}
              onPageChange={setPageNo}
              onPageSizeChange={handlePageSizeChange}
              pullingLoan={pullingLoan}
              stages={stages}
              activeCardLabel={activeCard ? cardLabels[activeCard] : null}
              filters={availableFilters}
              setFilters={setAvailableFilters}
              onApplyFilters={(override) => loadData(override)}
              onClearFilters={clearAvailableFilters}
              onExport={handleExportAvailableCases}
              exporting={exporting}
            />
          )}
        </>
      )}
    </div>
  );
}
