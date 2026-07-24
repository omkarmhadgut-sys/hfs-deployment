import { Button } from "../ui/button";
import Pagination from "../common/Pagination";
import {
  UserCheck,
  Clock3,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Filter,
  Download,
} from "lucide-react";

export default function ArchiveMainProcessing({
  data = [],
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  searchTerm,
  setSearchTerm,
  loadData,
  stages = [],
  filters,
  setFilters,
  sortConfig,
  setSortConfig,
  clearAllFilters,
  onExport,
  exporting = false,
}) {
  // Filter out meta keys to keep columns pristine
  const tableHeaders =
    data?.length > 0
      ? Object.keys(data[0]).filter((key) => key !== "manualPull")
      : [
          "Loan_No",
          "Customer_Name",
          "Product",
          "Scheme",
          "Processing_Stage",
          "Bot_Status",
          "Processing_Status",
          "TAT",
          "Record_Insertion_Date",
          "Record_Completion_Date",
        ];

  // 1. Beautiful Human-Readable Date Formatter
  const formatDateTime = (dateString) => {
    if (!dateString || dateString === "—" || dateString === "-") {
      return <span className="text-slate-300">—</span>;
    }
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      return (
        <div className="flex flex-col whitespace-nowrap">
          <span className="font-medium text-slate-700">
            {date.toLocaleDateString("en-US", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span className="text-xs text-slate-400">
            {date.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </span>
        </div>
      );
    } catch {
      return dateString;
    }
  };

  const formatTAT = (tatStr) => {
    if (!tatStr || tatStr === "—" || tatStr === "-") {
      return <span className="text-slate-300">—</span>;
    }
    const parts = tatStr.split(":");
    if (parts.length !== 3) return tatStr;

    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    const seconds = parseInt(parts[2], 10);

    return (
      <div className="flex items-center gap-1 font-medium text-slate-700 tabular-nums text-sm">
        {hours > 0 && (
          <>
            <span>{hours}</span>
            <span className="text-xs text-slate-400 font-normal mr-0.5">h</span>
          </>
        )}
        {(minutes > 0 || hours > 0) && (
          <>
            <span>{minutes}</span>
            <span className="text-xs text-slate-400 font-normal mr-0.5">m</span>
          </>
        )}
        <>
          <span>{seconds}</span>
          <span className="text-xs text-slate-400 font-normal">s</span>
        </>
      </div>
    );
  };

  const renderStatusBadge = (item) => {
    const isCompleted = item.Bot_Status === "Completed";
    const isInProgress = item.Bot_Status === "In Progress";
    const manualStatus = item?.manualPull?.unassigned_status?.toLowerCase();

    if (isCompleted && manualStatus === "unassigned") {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
          <UserCheck className="h-3.5 w-3.5" />
          Assigned: {item.manualPull.created_by}
        </span>
      );
    }

    if (
      isInProgress &&
      item.manualPull &&
      item?.manualPull?.ready_for_unassigned_at
    ) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
          <Clock3 className="h-3.5 w-3.5" />
          Pending Handover
        </span>
      );
    }

    if (manualStatus) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200 capitalize">
          {manualStatus}
        </span>
      );
    }

    return <span className="text-slate-400 text-xs">—</span>;
  };

  // 2. Sorting Handler logic
  const handleSort = (columnKey) => {
    let direction = "ASC";
    if (sortConfig.sortBy === columnKey && sortConfig.sortOrder === "ASC") {
      direction = "DESC";
    }
    setSortConfig({ sortBy: columnKey, sortOrder: direction });
    setTimeout(() => loadData(), 50);
  };

  const renderSortIcon = (columnKey) => {
    if (sortConfig.sortBy !== columnKey)
      return (
        <ArrowUpDown className="ml-1 h-3.5 w-3.5 text-slate-400 opacity-60 group-hover:opacity-100" />
      );
    return sortConfig.sortOrder === "ASC" ? (
      <ArrowUp className="ml-1 h-3.5 w-3.5 text-slate-800" />
    ) : (
      <ArrowDown className="ml-1 h-3.5 w-3.5 text-slate-800" />
    );
  };

  const hasActiveFilters =
    searchTerm ||
    filters?.fromDate ||
    filters?.toDate ||
    filters?.processingStage ||
    filters?.botStatus ||
    filters?.processingStatus;

  return (
    <div className="space-y-4 antialiased max-w-[1600px] mx-auto px-1 py-1">
      {/* Search & Advanced Filters Dashboard Wrapper */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <Filter className="h-4 w-4 text-indigo-600" />
            <span>Archive Search & Filters</span>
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
                onClick={clearAllFilters}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {/* Main Global Search */}
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search Loan No, Name, Product..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadData()}
            />
          </div>

          {/* Processing Stage Filter */}
          <div>
            <select
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
              value={filters?.processingStage || ""}
              onChange={(e) =>
                setFilters({ ...filters, processingStage: e.target.value })
              }
            >
              <option value="">All Processing Stages</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          {/* Bot Status Filter */}
          <div>
            <select
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
              value={filters?.botStatus || ""}
              onChange={(e) =>
                setFilters({ ...filters, botStatus: e.target.value })
              }
            >
              <option value="">All Bot Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Business Exception">Business Exception</option>
              <option value="Failed">Failed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {/* Processing Status Filter */}
          <div>
            <select
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
              value={filters?.processingStatus || ""}
              onChange={(e) =>
                setFilters({ ...filters, processingStatus: e.target.value })
              }
            >
              <option value="">All Processing Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Business Exception">Business Exception</option>
              <option value="Failed">Failed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {/* Apply Button */}
          <div>
            <Button
              onClick={loadData}
              size="sm"
              className="w-full bg-slate-800 text-white hover:bg-slate-700 h-8 text-xs font-semibold"
            >
              Apply Filters
            </Button>
          </div>
        </div>

        {/* Date Range Row */}
        <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              From Date:
            </label>
            <input
              type="date"
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-xs font-medium text-slate-700 focus:outline-none"
              value={filters.fromDate || ""}
              onChange={(e) =>
                setFilters({ ...filters, fromDate: e.target.value })
              }
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              To Date:
            </label>
            <input
              type="date"
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-xs font-medium text-slate-700 focus:outline-none"
              value={filters.toDate || ""}
              onChange={(e) =>
                setFilters({ ...filters, toDate: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Main Table View Structure */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="overflow-auto max-h-[calc(100vh-220px)] border border-slate-100 rounded-lg">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                {tableHeaders.map((header) => {
                  const isSortable = [
                    "Record_Insertion_Date",
                    "Record_Completion_Date",
                    "TAT",
                    "Loan_No",
                    "Product",
                  ].includes(header);
                  return (
                    <th
                      key={header}
                      onClick={() => isSortable && handleSort(header)}
                      className={`sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider ${
                        isSortable
                          ? "cursor-pointer select-none hover:bg-slate-200/70 transition-colors group"
                          : ""
                      } ${
                        header?.toLowerCase()?.includes("loan_no") ||
                        header?.toLowerCase()?.includes("product") ||
                        header?.toLowerCase()?.includes("scheme")
                          ? `min-w-[120px]`
                          : `min-w-[200px]`
                      }`}
                    >
                      <div className="flex items-center">
                        {header.replaceAll("_", " ")}
                        {isSortable && renderSortIcon(header)}
                      </div>
                    </th>
                  );
                })}
                <th className="sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Pulled By
                </th>
                <th className="sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={tableHeaders.length + 2}
                    className="py-12 text-center text-slate-400 text-sm font-medium"
                  >
                    No archive cases match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                data.map((item, idx) => (
                  <tr
                    key={item.Loan_No || idx}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    {tableHeaders.map((header) => (
                      <td
                        key={header}
                        className="p-4 text-sm font-medium text-slate-700"
                      >
                        {header?.trim()?.toLowerCase() === "tat" ? (
                          formatTAT(item[header])
                        ) : header.includes("Date") ? (
                          formatDateTime(item[header])
                        ) : item[header] === "-" || !item[header] ? (
                          <span className="text-slate-300">—</span>
                        ) : (
                          item[header]
                        )}
                      </td>
                    ))}

                    <td className="p-4 text-sm font-medium text-slate-700">
                      {item.manualPull?.created_by ? (
                        <span className="flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                          {item.manualPull.created_by}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    <td className="p-4">{renderStatusBadge(item)}</td>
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
