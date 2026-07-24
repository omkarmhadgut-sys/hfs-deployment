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
  CheckCircle2,
  UserCheck,
  AlertCircle,
  Search,
} from "lucide-react";
import { NoiseBackground } from "../ui/noise-background";
import { MagneticButton } from "../ui/magnetic-button";

export default function ArchiveMainProcessing({
  data,
  onPull,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  pullingLoan,
  searchTerm,
  setSearchTerm,
  loadData,
  cases,
  setCases,
}) {
  const [openLoan, setOpenLoan] = useState(null);

  // Filter out meta keys to keep the columns pristine
  const tableHeaders =
    data?.length > 0
      ? Object.keys(data[0]).filter((key) => key !== "manualPull")
      : [];

  const renderStatusBadge = (item) => {
    const isCompleted = item.Bot_Status === "Completed";
    const isInProgress = item.Bot_Status === "In Progress";
    const isException = item.Bot_Status === "Business Exception";
    const manualStatus = item?.manualPull?.unassigned_status?.toLowerCase();

    if (isCompleted && manualStatus === "unassigned") {
      return (
        // <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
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
            : // : `Requested for Unassignment`}
              `Pending Handover`}
        </span>
      );
    }

    if (manualStatus) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200 capitalize ">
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

    // Expecting "HH:MM:SS" format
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

  return (
    <div className="space-y-2 antialiased max-w-[1600px] mx-auto px-1 py-1">
      {/* Top Filter Dashboard Actions */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search User ID, Name or Email..."
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm font-medium text-slate-700 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadData()}
            />
          </div>
          <Button
            onClick={loadData}
            size="sm"
            className="bg-slate-800 text-white hover:bg-slate-700 h-9 shrink-0"
          >
            Search
          </Button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* <select
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select> */}

          {/* <select
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 focus:outline-none"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPageNo(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active Accounts</option>
            <option value="inactive">Suspended Accounts</option>
          </select> */}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 tracking-tight">
            Archive Cases
          </h2>
        </div>

        <div className="overflow-auto max-h-[calc(100vh-300px)] border border-slate-100 rounded-lg">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300">
                {tableHeaders.map((header) => (
                  <th
                    key={header}
                    // className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider"
                    className={`sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider ${header?.toLowerCase()?.includes("loan_no") || header?.toLowerCase()?.includes("product") || header?.toLowerCase()?.includes("scheme") ? `min-w-[100px]` : `min-w-[200px]`}  `}
                  >
                    {header.replaceAll("_", " ")}
                  </th>
                ))}
                {/* NEW COLUMN HEADER */}
                {/* <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider"> */}
                <th className="sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Pulled By
                </th>
                {/* <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider"> */}
                <th className="sticky top-0 z-1 bg-slate-100 backdrop-blur-sm p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                {/* <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right"> */}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.map((item) => (
                <tr
                  key={item.Loan_No}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  {tableHeaders.map((header) => (
                    <td
                      key={header}
                      className="p-4 text-sm font-medium text-slate-700"
                    >
                      {/* {item[header] === "-" || !item[header] ? (
                      <span className="text-slate-300">—</span>
                    ) : (
                      item[header]
                    )} */}
                      {header?.trim()?.toLowerCase() === "tat" ? (
                        formatTAT(item[header])
                      ) : item[header] === "-" || !item[header] ? (
                        <span className="text-slate-300">—</span>
                      ) : (
                        item[header]
                      )}
                    </td>
                  ))}

                  {/* NEW COLUMN DATA CELL */}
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
              ))}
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
