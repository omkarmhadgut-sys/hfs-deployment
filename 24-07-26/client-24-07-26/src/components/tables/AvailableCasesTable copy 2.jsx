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
  CheckCircle2,
  UserCheck,
  Clock,
  AlertTriangle,
  ArrowRight,
  Loader2,
} from "lucide-react";

/* ─── Status chip variants ──────────────────────────────────────────────── */
const StatusChip = ({ icon: Icon, label, variant }) => {
  const variants = {
    success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    info: "bg-sky-50 text-sky-700 border border-sky-200",
    warning: "bg-amber-50 text-amber-600 border border-amber-200",
    danger: "bg-rose-50 text-rose-600 border border-rose-200",
    muted: "bg-surface-2 text-text-muted border border-border",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${variants[variant]}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
      {label}
    </span>
  );
};

/* ─── Pull CTA button ────────────────────────────────────────────────────── */
const PullButton = ({ loanNo, isPulling, onConfirm }) => {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button
          disabled={isPulling}
          className={`
            group relative inline-flex items-center gap-2 rounded-lg px-4 py-2
            text-sm font-semibold text-white shadow-md transition-all duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2
            ${
              isPulling
                ? "cursor-not-allowed bg-indigo-400"
                : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-200 hover:shadow-lg active:scale-95"
            }
          `}
        >
          {/* pulse ring — only when idle */}
          {!isPulling && (
            <span className="absolute inset-0 rounded-lg ring-2 ring-indigo-400/0 transition-all duration-300 group-hover:ring-indigo-400/40 group-hover:ring-offset-1" />
          )}

          {isPulling ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Claiming…
            </>
          ) : (
            <>
              Claim Case
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </AlertDialogTrigger>

      <AlertDialogContent className="max-w-sm rounded-2xl border border-border bg-surface shadow-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base font-semibold text-text-primary">
            Claim this case?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-text-muted">
            Loan{" "}
            <span className="font-semibold text-text-primary">{loanNo}</span>{" "}
            will be assigned to your worklist and removed from bot processing.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={async () => {
              await onConfirm(loanNo);
              setOpen(false);
            }}
            className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500"
          >
            Yes, claim it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

/* ─── Action cell renderer ───────────────────────────────────────────────── */
const renderAction = (item, onPull, pullingLoan) => {
  const isCompleted = item.Processing_Status === "Completed";
  const isInProgress = item.Processing_Status === "In Progress";
  const manualStatus = item?.manualPull?.unassigned_status?.toLowerCase();

  if (isCompleted && !item.manualPull) {
    return (
      <StatusChip icon={CheckCircle2} label="Bot completed" variant="success" />
    );
  }

  if (isCompleted && manualStatus === "unassigned") {
    return (
      <StatusChip
        icon={UserCheck}
        label={`Assigned · ${item.manualPull.created_by}`}
        variant="info"
      />
    );
  }

  if (isInProgress && item.manualPull) {
    return (
      <StatusChip icon={Clock} label="Pending handover" variant="warning" />
    );
  }

  if (item.Processing_Status === "Business Exception") {
    return (
      <StatusChip
        icon={AlertTriangle}
        label="Action required"
        variant="danger"
      />
    );
  }

  if (isInProgress && !item.manualPull) {
    return (
      <PullButton
        loanNo={item.Loan_No}
        isPulling={pullingLoan === item.Loan_No}
        onConfirm={onPull}
      />
    );
  }

  return <span className="text-sm text-text-muted">—</span>;
};

/* ─── Main table ─────────────────────────────────────────────────────────── */
export default function AvailableCasesTable({
  data = [],
  onPull,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  pullingLoan,
}) {
  const tableHeaders =
    data.length > 0
      ? Object.keys(data[0]).filter((key) => key !== "manualPull")
      : [];

  const friendlyHeader = (key) =>
    key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      {/* Table header bar */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">
            Available Cases
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            {total ?? data.length} cases · claim before bot completes
          </p>
        </div>
        {/* Legend */}
        <div className="hidden items-center gap-4 text-xs text-text-muted sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Bot done
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-500" /> Claimable
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2">
              {tableHeaders.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-muted"
                >
                  {friendlyHeader(h)}
                </th>
              ))}
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-text-muted">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={tableHeaders.length + 1}
                  className="py-16 text-center text-sm text-text-muted"
                >
                  No cases available right now.
                </td>
              </tr>
            ) : (
              data.map((item) => {
                const isClaimable =
                  item.Processing_Status === "In Progress" && !item.manualPull;

                return (
                  <tr
                    key={item.Loan_No}
                    className={`transition-colors duration-100 ${
                      isClaimable
                        ? "hover:bg-indigo-50/40"
                        : "hover:bg-surface-2/60"
                    }`}
                  >
                    {tableHeaders.map((h) => (
                      <td
                        key={h}
                        className={`whitespace-nowrap px-4 py-3 ${
                          h === "Loan_No"
                            ? "font-mono font-semibold text-text-primary"
                            : "text-text-secondary"
                        }`}
                      >
                        {item[h] ?? "—"}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      {renderAction(item, onPull, pullingLoan)}
                    </td>
                  </tr>
                );
              })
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
