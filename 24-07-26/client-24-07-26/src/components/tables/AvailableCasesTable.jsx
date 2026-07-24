import { Button } from "../ui/button";
import Pagination from "../common/Pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import {
  Hand,
  Clock3,
  UserCheck,
  Search,
  X,
  Filter,
  Download,
} from "lucide-react";
import { MagneticButton } from "../ui/magnetic-button";

export default function AvailableCasesTable({
  data = [],
  onPull,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  pullingLoan,
  stages = [],
  activeCardLabel,
  filters = {
    loanNo: "",
    processingStage: "",
    botStatus: "",
    processingStatus: "",
  },
  setFilters,
  onApplyFilters,
  onClearFilters,
  onExport,
  exporting = false,
}) {
  const [openLoan, setOpenLoan] = useState(null);

  // Fallback headers if data is empty or missing
  const rawHeaders =
    data?.length > 0
      ? Object.keys(data[0]).filter((key) => key !== "manualPull")
      : [
          "Loan_No",
          "Product",
          "Scheme",
          "Processing_Stage",
          "Bot_Status",
          "Processing_Status",
          "TAT",
          "Remarks",
        ];

  // Separate Loan_No to lock it as the first column
  const middleHeaders = rawHeaders.filter(
    (key) => key.toLowerCase() !== "loan_no",
  );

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
          {manualStatus?.trim()?.toLowerCase() !==
          "requested for manual process"
            ? manualStatus
            : `Pending Handover`}
        </span>
      );
    }

    if (manualStatus) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200 capitalize">
          {manualStatus || "-"}
        </span>
      );
    }

    return (
      <Button
        size="sm"
        variant="ghost"
        disabled
        className="text-slate-400 cursor-not-allowed text-xs"
      >
        -
      </Button>
    );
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

  const renderRowAction = (item) => {
    const isInProgress =
      item.Bot_Status === "In Progress" || item.Bot_Status === null;
    const isPullable = isInProgress && !item.manualPull;

    if (!isPullable) {
      return (
        <Button
          size="sm"
          variant="ghost"
          disabled
          className="text-slate-400 cursor-not-allowed text-xs"
        >
          Unavailable
        </Button>
      );
    }

    return (
      <AlertDialog
        open={openLoan === item.Loan_No}
        onOpenChange={(open) => setOpenLoan(open ? item.Loan_No : null)}
      >
        <AlertDialogTrigger asChild>
          <MagneticButton>
            <Button className="relative overflow-hidden bg-emerald-600 font-semibold text-white shadow-[0_2px_8px_-2px_rgba(16,185,129,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-300 hover:bg-emerald-500 hover:shadow-[0_4px_12px_-2px_rgba(16,185,129,0.5)] active:scale-[0.98] text-xs px-3.5 py-1.5 flex items-center gap-1.5 rounded-lg border border-emerald-700/50 group">
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              <Hand className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-12" />
              <span className="tracking-wide">
                {pullingLoan === item.Loan_No ? "Pulling..." : "Manual Pull"}
              </span>
            </Button>
          </MagneticButton>
        </AlertDialogTrigger>

        <AlertDialogContent className="bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(0,0,0,0.1)] max-w-md rounded-2xl p-6 antialiased">
          <AlertDialogHeader>
            <div className="flex items-center text-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100">
                <Hand className="h-5 w-5 text-emerald-600" />
              </div>
              <AlertDialogTitle className="text-lg font-bold text-slate-900 tracking-tight">
                Confirm Manual Allocation
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-sm text-slate-500 mt-2 leading-relaxed">
              Are you sure you want to manually pull case{" "}
              <span className="font-semibold text-emerald-700 bg-emerald-50/80 px-2 py-0.5 rounded border border-emerald-100 font-mono">
                {item.Loan_No}
              </span>
              ?
              <br />
              <br />
              This action safely intercepts the pipeline automation queue and
              securely assigns this processing task directly to your profile
              workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-6 flex gap-2.5 justify-end">
            <AlertDialogCancel className="border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-xl px-4 py-2 text-sm transition-colors">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl px-5 py-2 text-sm shadow-md shadow-emerald-600/10 transition-all"
              onClick={async () => {
                await onPull(item.Loan_No);
                setOpenLoan(null);
              }}
            >
              Confirm Pull
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  };

  const hasActiveFilters =
    filters?.loanNo ||
    filters?.processingStage ||
    filters?.botStatus ||
    filters?.processingStatus ||
    activeCardLabel;

  return (
    <div className="space-y-4 antialiased">
      {/* Filters and Search Header Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <Filter className="h-4 w-4 text-indigo-600" />
            <span>Search & Filters</span>
            {activeCardLabel && (
              <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                Card Filter: {activeCardLabel}
              </span>
            )}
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

          {/* Processing Stage Dropdown Filter (Dynamic from Backend) */}
          <div>
            <select
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={filters?.processingStage || ""}
              onChange={(e) => {
                const nextFilters = {
                  ...filters,
                  processingStage: e.target.value,
                };
                setFilters?.(nextFilters);
                onApplyFilters?.(nextFilters);
              }}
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
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={filters?.botStatus || ""}
              onChange={(e) => {
                const nextFilters = { ...filters, botStatus: e.target.value };
                setFilters?.(nextFilters);
                onApplyFilters?.(nextFilters);
              }}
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
          <div className="flex gap-2">
            <select
              className="w-full bg-slate-50/70 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              value={filters?.processingStatus || ""}
              onChange={(e) => {
                const nextFilters = {
                  ...filters,
                  processingStatus: e.target.value,
                };
                setFilters?.(nextFilters);
                onApplyFilters?.(nextFilters);
              }}
            >
              <option value="">All Processing Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Business Exception">Business Exception</option>
              <option value="Failed">Failed</option>
              <option value="Pending">Pending</option>
            </select>

            <Button
              onClick={() => onApplyFilters?.()}
              size="sm"
              className="bg-indigo-600 text-white hover:bg-indigo-700 h-8 shrink-0 px-3 text-xs"
            >
              Apply
            </Button>
          </div>
        </div>
      </div>

      {/* Main Table Wrapper */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-3.5 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 tracking-tight">
            Available Queue Cases
          </h2>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
            Total: {total} cases
          </span>
        </div>

        {/* Scrollable Container with Sticky Columns */}
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-260px)] border-t border-slate-100">
          <table className="w-full border-collapse text-left min-w-[1000px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                {/* LOCKED FIRST COLUMN: Loan No Header */}
                <th className="sticky top-0 left-0 z-30 bg-slate-100 p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.08)] min-w-[120px]">
                  Loan No
                </th>

                {/* MIDDLE SCROLLABLE COLUMNS */}
                {middleHeaders.map((header) => (
                  <th
                    key={header}
                    className="sticky top-0 z-10 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[160px]"
                  >
                    {header.replaceAll("_", " ")}
                  </th>
                ))}
                <th className="sticky top-0 z-10 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[150px]">
                  Pulled By
                </th>
                <th className="sticky top-0 z-10 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider min-w-[160px]">
                  Status
                </th>

                {/* LOCKED LAST COLUMN: Action Interface Header */}
                <th className="sticky top-0 right-0 z-30 bg-slate-100 p-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-l border-slate-200 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.08)] text-right min-w-[150px]">
                  Action Interface
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={middleHeaders.length + 3}
                    className="py-12 text-center text-slate-400 text-sm font-medium"
                  >
                    No available cases match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr
                    key={item.Loan_No}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* LOCKED FIRST COLUMN: Loan No Cell */}
                    <td className="sticky left-0 z-20 bg-white group-hover:bg-slate-50/90 p-4 text-sm font-bold text-indigo-600 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.04)] min-w-[120px]">
                      {item.Loan_No}
                    </td>

                    {/* MIDDLE SCROLLABLE CELLS */}
                    {middleHeaders.map((header) => (
                      <td
                        key={header}
                        className="p-4 text-sm font-medium text-slate-700 min-w-[160px]"
                      >
                        {header?.trim()?.toLowerCase() === "tat" ? (
                          formatTAT(item[header])
                        ) : item[header] === "-" || !item[header] ? (
                          <span className="text-slate-300">—</span>
                        ) : (
                          item[header]
                        )}
                      </td>
                    ))}

                    <td className="p-4 text-sm font-medium text-slate-700 min-w-[150px]">
                      {item.manualPull?.created_by ? (
                        <span className="flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                          {item.manualPull.created_by}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>

                    <td className="p-4 min-w-[160px]">
                      {renderStatusBadge(item)}
                    </td>

                    {/* LOCKED LAST COLUMN: Action Interface Cell */}
                    <td className="sticky right-0 z-20 bg-white group-hover:bg-slate-50/90 p-4 text-right border-l border-slate-200 shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.04)] min-w-[150px]">
                      {renderRowAction(item)}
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
