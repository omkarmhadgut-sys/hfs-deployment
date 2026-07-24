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

import { Hand, Clock3, CheckCircle2, UserCheck } from "lucide-react";

export default function AvailableCasesTable({
  data,
  onPull,
  page,
  total,
  limit,
  onPageChange,
  onPageSizeChange,
  pullingLoan,
}) {
  const [openLoan, setOpenLoan] = useState(null);

  const tableHeaders =
    data?.length > 0
      ? Object.keys(data[0]).filter((key) => key !== "manualPull")
      : [];

  const renderAction = (item) => {
    const isCompleted = item.Processing_Status === "Completed";

    const isInProgress = item.Processing_Status === "In Progress";

    const manualStatus = item?.manualPull?.unassigned_status?.toLowerCase();

    // Completed by Bot
    if (isCompleted && !item.manualPull) {
      return (
        <div className="inline-flex items-center gap-2 rounded-md bg-green-100 px-3 py-2 text-sm font-medium text-green-700">
          <CheckCircle2 className="h-4 w-4" />
          Bot Completed
        </div>
      );
    }

    // Assigned to Manual Team
    if (isCompleted && manualStatus === "unassigned") {
      return (
        <div className="inline-flex items-center gap-2 rounded-md bg-blue-100 px-3 py-2 text-sm font-medium text-blue-700">
          <UserCheck className="h-4 w-4" />
          Assigned: {item.manualPull.created_by}
        </div>
      );
    }

    // Pending Handover
    if (isInProgress && item.manualPull) {
      return (
        <div className="inline-flex items-center gap-2 rounded-md bg-amber-100 px-3 py-2 text-sm font-medium text-amber-700">
          <Clock3 className="h-4 w-4" />
          Pending Handover
        </div>
      );
    }

    // Manual Pull Available
    if (isInProgress && !item.manualPull) {
      return (
        <AlertDialog
          open={openLoan === item.Loan_No}
          onOpenChange={(open) => setOpenLoan(open ? item.Loan_No : null)}
        >
          <AlertDialogTrigger asChild>
            <Button
              size="sm"
              className="bg-orange-600 text-white hover:bg-orange-700"
            >
              <Hand className="mr-1 h-4 w-4" />
              {pullingLoan === item.Loan_No ? "Pulling..." : "Manual Pull"}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent className="bg-surface text-text-primary border border-border shadow-xl max-w-md rounded-xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Manual Pull</AlertDialogTitle>

              <AlertDialogDescription>
                Are you sure you want to manually pull Loan
                <span className="font-semibold"> {item.Loan_No}</span>
                ?
                <br />
                <br />
                Once pulled, this case will be assigned to your worklist and
                removed from the bot processing queue.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>

              <AlertDialogAction
                onClick={async () => {
                  await onPull(item.Loan_No);
                  setOpenLoan(null);
                }}
              >
                Pull Case
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    }

    // Business Exception
    if (item.Processing_Status === "Business Exception") {
      return (
        <div className="inline-flex items-center gap-2 rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700">
          Action Required
        </div>
      );
    }

    return <span className="text-sm text-text-muted">-</span>;
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">Available Cases</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-2">
            <tr>
              {tableHeaders.map((header) => (
                <th key={header} className="p-3 text-left">
                  {header.replaceAll("_", " ")}
                </th>
              ))}

              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr key={item.Loan_No} className="border-t border-border">
                {tableHeaders.map((header) => (
                  <td key={header} className="p-3">
                    {item[header] ?? "-"}
                  </td>
                ))}

                <td className="p-3 text-center">{renderAction(item)}</td>
              </tr>
            ))}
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
