import { useEffect, useMemo, useState } from "react";
import {
  Download,
  Filter,
  RefreshCw,
  FileText,
  Hand,
  Clock3,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import DashboardCards from "../components/dashboard/DashboardCards";
import AvailableCasesTable from "../components/tables/AvailableCasesTable";

import { pulledCases as initialPulledCases } from "../data/pulledCases";
import { auditLogs as initialAuditLogs } from "../data/auditLogs";
import { disbursementCases } from "@/data/disbursementSampleData";
import {
  getAvailableCases,
  getMyWorklist,
  pullCase,
} from "@/api/manualPull.service";
import Pagination from "@/components/common/Pagination";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const pageConfig = {
  dashboard: {
    title: "Dashboard",
    subtitle:
      "Monitor loan disbursement cases and manual authorization activities",
  },

  manualPull: {
    title: "Available Cases",
    subtitle:
      "Cases available for manual pull before bot processing completion",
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

const formattedDate = (date) => {
  if (!date) {
    return null;
  }
  return new Date(date).toLocaleString("en-IN", {
    // timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">{title}</h1>

        <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function ActionButton({ icon: Icon, children, variant = "secondary" }) {
  const variants = {
    primary: "border-primary bg-primary text-white",

    secondary: "border-border bg-surface text-text-primary",

    accent: "border-accent bg-accent text-primary",
  };

  return (
    <button
      className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium ${variants[variant]}`}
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
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">My Pulled Cases</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-2">
            <tr>
              <th className="p-3 text-left">Loan No</th>
              {/* <th className="p-3 text-left">Customer</th> */}
              {/* <th className="p-3 text-left">Bot Status</th> */}
              <th className="p-3 text-left">Unassigned Stage</th>
              <th className="p-3 text-left">Pulled By</th>
              <th className="p-3 text-left">User Requested At</th>
              <th className="p-3 text-left">Ready for Unassigned At</th>
              <th className="p-3 text-left">Unassigned At</th>
              <th className="p-3 text-left">Remark</th>
              {/* <th className="p-3 text-left">Date</th> */}
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr key={item.id} className="border-t border-border">
                <td className="p-3">{item.Loan_No}</td>

                {/* <td className="p-3">{item.Customer_Name}</td> */}

                {/* <td className="p-3">{item.Bot_Status}</td> */}

                <td className="p-3">{item.unassigned_status}</td>

                <td className="p-3">{item.created_by}</td>

                <td className="p-3">{formattedDate(item.user_requested_at)}</td>

                <td className="p-3">
                  {formattedDate(item.ready_for_unassigned_at)}
                </td>

                <td className="p-3">{formattedDate(item.unassigned_at)}</td>

                <td className="p-3">{item.Remark}</td>

                {/* <td className="p-3">{item.created_at}</td> */}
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

function AuditTable({ data }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">Audit Logs</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-surface-2">
            <tr>
              <th className="p-3 text-left">Loan No</th>
              <th className="p-3 text-left">Action</th>
              <th className="p-3 text-left">User</th>
              <th className="p-3 text-left">Date</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item, index) => (
              <tr key={index} className="border-t border-border">
                <td className="p-3">{item.Loan_No}</td>

                <td className="p-3">{item.Action}</td>

                <td className="p-3">{item.User}</td>

                <td className="p-3">{item.Date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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

  const stats = useMemo(() => {
    // const completed = cases.filter((item) =>
    //   item?.manualPull?.unassigned_status
    //     ?.toLowerCase()
    //     ?.includes("unassigned"),
    // ).length;
    // const inProgress = cases.filter(
    //   (item) => item?.Processing_Status === "In Progress",
    // ).length;
    // const available = cases.filter((item) =>
    //   item?.manualPull?.unassigned_status?.toLowerCase()?.includes("request"),
    // ).length;

    // return {
    //   total: totalRecords,

    //   completed: completed,

    //   available: available,

    //   inProgress: inProgress,
    // };

    const botCompleted = cases.filter(
      (item) => item.Processing_Status === "Completed" && !item.manualPull,
    ).length;

    const manualCompleted = cases.filter(
      (item) =>
        item.Processing_Status === "Completed" &&
        item?.manualPull?.unassigned_status?.toLowerCase() === "unassigned",
    ).length;

    const pendingHandover = cases.filter(
      (item) => item.Processing_Status === "In Progress" && item.manualPull,
    ).length;

    const availableForPull = cases.filter(
      (item) => item.Processing_Status === "In Progress" && !item.manualPull,
    ).length;

    return {
      total: totalRecords,
      botCompleted,
      manualCompleted,
      pendingHandover,
      availableForPull,
    };
  }, [cases]);

  const availableCases = useMemo(
    () => cases.filter((item) => item.Bot_Status !== "Completed"),
    [cases],
  );

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPageNo(1);
  };

  // const handleManualPull = (loanNumber) => {
  //   const selectedCase = cases.find((item) => item.Loan_No === loanNumber);

  //   if (!selectedCase) return;

  //   const pulledRecord = {
  //     id: Date.now(),

  //     Loan_No: selectedCase.Loan_No,

  //     Customer_Name: selectedCase.Customer_Name,

  //     Manual_Stage: "Authorization Review",

  //     Manual_Status: "In Progress",

  //     Manual_Remark: "Pulled from dashboard",

  //     created_by: "Operations User",

  //     created_at: new Date().toLocaleString(),
  //   };

  //   setPulledCases((prev) => [pulledRecord, ...prev]);

  //   setAuditLogs((prev) => [
  //     {
  //       Loan_No: selectedCase.Loan_No,

  //       Action: "Manual Pull",

  //       User: "Operations User",

  //       Date: new Date().toLocaleString(),
  //     },
  //     ...prev,
  //   ]);
  // };
  const handleManualPull = async (loanNumber) => {
    try {
      setPullingLoan(loanNumber);

      await pullCase({
        case_id: loanNumber,
      });

      // toast.success("Case pulled successfully", {
      //   description: `Loan ${loanNumber} has been assigned to your worklist.`,
      // });

      toast.success("Manual Pull Completed", {
        description: `Loan ${loanNumber} assigned to your worklist.`,
        action: {
          label: "View Worklist",
          onClick: () => navigate("/my-pulled-cases"),
        },
      });

      await loadData();
    } catch (error) {
      console.error(error);

      toast.error("Manual pull failed", {
        description: error?.response?.data?.message || "Unable to pull case",
      });

      alert(error?.response?.data?.message || "Unable to pull case");
    } finally {
      setPullingLoan(null);
    }
  };

  const loadData = async () => {
    console.log("load data");
    try {
      setLoading(true);

      // if (page === "dashboard") {
      //   const [statsRes, casesRes] = await Promise.all([
      //     getDashboardStats(),
      //     getAvailableCases({
      //       page: 1,
      //       limit: 10,
      //     }),
      //   ]);

      //   setStats(statsRes.data.data);

      //   setAvailableCases(casesRes.data.data.data);
      // }

      console.log({ page });
      // if (page === "available-cases") {
      if (page === "manualPull") {
        const casesRes = await getAvailableCases({
          page: pageNo,
          limit: pageSize,
        });

        setCases(casesRes.data.data.data);
        setTotalRecords(casesRes.data.data.total);
      }

      if (page === "myPulledCases") {
        const response = await getMyWorklist({
          page: pageNo,
          limit: pageSize,
        });

        setPulledCases(response.data.data.data);
        setTotalRecords(response.data.data.total);
      }

      // if (page === "audit") {
      //   const response = await getAuditLogs();

      //   setAuditLogs(response.data.data);
      // }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, pageNo, pageSize]);

  const config = pageConfig[page] || pageConfig.dashboard;

  if (page === "manualPull") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle}>
          {/* <ActionButton icon={RefreshCw} variant="primary">
            Refresh
          </ActionButton> */}
        </PageHeader>

        <div className="mb-6">
          <DashboardCards stats={stats} />
        </div>

        <PageHeader title={config.title} subtitle={config.subtitle}>
          <ActionButton icon={Filter}>Filter</ActionButton>
        </PageHeader>

        {/* <AvailableCasesTable data={availableCases} onPull={handleManualPull} /> */}
        <>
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
          {/* <Pagination
            page={pageNo}
            total={totalRecords}
            limit={pageSize}
            onPageChange={setPageNo}
          /> */}
        </>
      </>
      // <>
      //   <PageHeader title={config.title} subtitle={config.subtitle}>
      //     <ActionButton icon={Filter}>Filter</ActionButton>
      //   </PageHeader>

      //   <AvailableCasesTable data={availableCases} onPull={handleManualPull} />
      // </>
    );
  }

  if (page === "myPulledCases") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle}>
          {/* <ActionButton icon={RefreshCw}>Refresh</ActionButton> */}
        </PageHeader>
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

  if (page === "audit") {
    return (
      <>
        <PageHeader title={config.title} subtitle={config.subtitle}>
          <ActionButton icon={Download}>Export</ActionButton>
        </PageHeader>

        <AuditTable data={auditLogs} />
      </>
    );
  }

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle}>
        {/* <ActionButton icon={RefreshCw} variant="primary">
          Refresh
        </ActionButton> */}
      </PageHeader>

      <div className="mb-6">
        <DashboardCards stats={stats} />
      </div>

      <AvailableCasesTable data={availableCases} onPull={handleManualPull} />
    </>
  );
}
