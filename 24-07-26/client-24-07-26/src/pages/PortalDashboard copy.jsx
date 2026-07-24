import { createElement, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bot,
  Calendar,
  CheckCircle,
  Clock,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  Hand,
  MoveRight,
  PauseCircle,
  RefreshCw,
  Timer,
  XCircle,
  Zap,
} from "lucide-react";

const initialCases = [
  {
    loanId: "LN-2026-08847",
    customer: "Aarav Sharma",
    type: "Home Loan",
    amount: "₹42.5L",
    stage: "KYC Verification",
    bot: "BOT-KYC-01",
    status: "inprogress",
    sla: "1h 42m",
    updated: "10:41 AM",
  },
  {
    loanId: "LN-2026-08862",
    customer: "Meera Iyer",
    type: "Vehicle Loan",
    amount: "₹11.8L",
    stage: "Disbursement",
    bot: "BOT-DISB-02",
    status: "pending",
    sla: "2h 14m",
    updated: "10:39 AM",
  },
  {
    loanId: "LN-2026-08879",
    customer: "Rohan Mehta",
    type: "Business Loan",
    amount: "₹88.0L",
    stage: "Credit Assessment",
    bot: "BOT-CRD-01",
    status: "failed",
    sla: "48m",
    updated: "10:36 AM",
  },
  {
    loanId: "LN-2026-08881",
    customer: "Nisha Rao",
    type: "Home Loan",
    amount: "₹53.2L",
    stage: "Legal / Collateral",
    bot: "BOT-LEG-01",
    status: "hold",
    sla: "Manual",
    updated: "10:29 AM",
  },
  {
    loanId: "LN-2026-08895",
    customer: "Kabir Khan",
    type: "Personal Loan",
    amount: "₹7.4L",
    stage: "Document Verification",
    bot: "BOT-DOC-03",
    status: "completed",
    sla: "-",
    updated: "10:22 AM",
  },
  {
    loanId: "LN-2026-08904",
    customer: "Priya Nair",
    type: "Loan Against Property",
    amount: "₹1.2Cr",
    stage: "Application Review",
    bot: "BOT-MAIL-01",
    status: "inprogress",
    sla: "3h 08m",
    updated: "10:18 AM",
  },
  {
    loanId: "LN-2026-08912",
    customer: "Siddharth Jain",
    type: "Home Loan",
    amount: "₹64.9L",
    stage: "Disbursement",
    bot: "BOT-DISB-01",
    status: "pending",
    sla: "1h 05m",
    updated: "10:13 AM",
  },
];

const bots = [
  { name: "BOT-MAIL-01", status: "online", stat: "86", label: "Mail IDs read" },
  { name: "BOT-KYC-01", status: "online", stat: "41", label: "KYC checks" },
  { name: "BOT-DOC-03", status: "warning", stat: "18", label: "Queue depth" },
  { name: "BOT-DISB-01", status: "online", stat: "63", label: "Disbursals" },
  { name: "BOT-DISB-02", status: "offline", stat: "0", label: "Not responding" },
  { name: "BOT-CRD-01", status: "online", stat: "29", label: "Credit checks" },
];

const activity = [
  {
    type: "warning",
    text: "Manual pull requested for LN-2026-08881",
    meta: "Bot status changed to Manual Hold",
    time: "2m",
  },
  {
    type: "success",
    text: "LN-2026-08895 completed by BOT-DOC-03",
    meta: "Disbursement ready",
    time: "8m",
  },
  {
    type: "error",
    text: "BOT-DISB-02 heartbeat missed",
    meta: "Cases re-routed to BOT-DISB-01",
    time: "14m",
  },
  {
    type: "info",
    text: "Bot-1 queued 23 matching loan IDs",
    meta: "Mail reader batch completed",
    time: "21m",
  },
];

const statusConfig = {
  completed: {
    label: "Completed",
    className: "bg-success-bg text-success",
  },
  inprogress: {
    label: "In Progress",
    className: "bg-info-bg text-info",
  },
  pending: {
    label: "Pending",
    className: "bg-warning-bg text-warning",
  },
  hold: {
    label: "Manual Hold",
    className: "bg-violet-50 text-violet-700",
  },
  failed: {
    label: "Failed",
    className: "bg-error-bg text-error",
  },
};

const botStatusConfig = {
  online: "border-success/30 bg-success-bg text-success",
  warning: "border-warning/30 bg-warning-bg text-warning",
  offline: "border-error/30 bg-error-bg text-error",
};

const pageCopy = {
  dashboard: {
    title: "Operations Dashboard",
    subtitle: "Bot processing, manual intervention, and month-end SLA view",
  },
  monitor: {
    title: "Live Monitor",
    subtitle: "Real-time bot activity and pipeline status",
  },
  queue: {
    title: "Manual Pull Queue",
    subtitle: "Cases available for manual intervention before completion",
  },
  worklist: {
    title: "Manual Worklist",
    subtitle: "Cases already taken by operations users",
  },
  cases: {
    title: "Case Search",
    subtitle: "Search across all loan IDs, borrowers, and bot stages",
  },
  reports: {
    title: "Reports",
    subtitle: "Daily, monthly, manual intervention, and bot efficiency reports",
  },
  audit: {
    title: "Audit Logs",
    subtitle: "Full traceability for bank operations and manual overrides",
  },
  settings: {
    title: "Settings",
    subtitle: "Portal configuration, refresh intervals, and bot guardrails",
  },
};

const Button = ({ children, icon: Icon, variant = "secondary", onClick }) => {
  const variants = {
    primary: "border-primary bg-primary text-white hover:bg-primary-hover",
    secondary:
      "border-border bg-surface text-text-primary hover:border-border-strong hover:bg-canvas",
    warning:
      "border-amber-200 bg-amber-50 text-warning hover:bg-warning-bg",
    accent: "border-accent bg-accent text-primary hover:bg-accent-light",
    ghost: "border-transparent bg-transparent text-text-secondary hover:bg-canvas",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition ${variants[variant]}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
};

const Badge = ({ status }) => {
  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${config.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
};

const Card = ({ children, className = "" }) => (
  <section
    className={`overflow-hidden rounded-lg border border-border bg-surface shadow-sm ${className}`}
  >
    {children}
  </section>
);

const KpiCard = ({ title, value, sub, trend, icon: Icon, variant }) => {
  const variants = {
    primary: "before:bg-primary text-primary bg-blue-50",
    success: "before:bg-success text-success bg-success-bg",
    warning: "before:bg-accent text-warning bg-warning-bg",
    error: "before:bg-error text-error bg-error-bg",
    info: "before:bg-info text-info bg-info-bg",
  };

  return (
    <Card className={`relative p-5 before:absolute before:left-0 before:right-0 before:top-0 before:h-1 ${variants[variant]}`}>
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-current/10">
          {createElement(Icon, { className: "h-5 w-5" })}
        </div>
        {trend && (
          <span className="rounded-full bg-current/10 px-2 py-0.5 text-xs font-semibold">
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="font-mono text-kpi font-bold text-text-primary">
          {value}
        </div>
        <div className="mt-1 text-sm font-semibold uppercase tracking-[0.04em] text-text-muted">
          {title}
        </div>
        <div className="mt-1 text-xs text-text-muted">{sub}</div>
      </div>
    </Card>
  );
};

const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
      <p className="mt-1 text-base text-text-muted">{subtitle}</p>
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const CasesTable = ({ cases, onManualPull, showManualAction = true }) => (
  <Card>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
      <div>
        <h2 className="text-md font-semibold">Loan Processing Cases</h2>
        <p className="text-sm text-text-muted">
          Bot status must be incomplete before manual pull is allowed
        </p>
      </div>
      <Button icon={Filter}>Filter</Button>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead className="bg-surface-2 text-xs font-semibold uppercase tracking-[0.04em] text-text-muted">
          <tr>
            {[
              "Loan ID",
              "Customer",
              "Type",
              "Amount",
              "Current Step",
              "Bot",
              "Status",
              "SLA",
              "Action",
            ].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {cases.map((item) => {
            const canPull = !["completed", "hold"].includes(item.status);

            return (
              <tr key={item.loanId} className="hover:bg-surface-2/70">
                <td className="px-4 py-3 font-mono text-sm font-medium text-primary">
                  {item.loanId}
                </td>
                <td className="px-4 py-3">{item.customer}</td>
                <td className="px-4 py-3 text-text-secondary">{item.type}</td>
                <td className="px-4 py-3 font-mono text-sm">{item.amount}</td>
                <td className="px-4 py-3">{item.stage}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-muted">
                  {item.bot}
                </td>
                <td className="px-4 py-3">
                  <Badge status={item.status} />
                </td>
                <td className="px-4 py-3 font-mono text-xs text-warning">
                  {item.sla}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      title="View case details"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-canvas hover:text-text-primary"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    {showManualAction && (
                      <button
                        type="button"
                        title={canPull ? "Pull to manual worklist" : "Manual pull unavailable"}
                        disabled={!canPull}
                        onClick={() => onManualPull(item.loanId)}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-text-secondary hover:bg-warning-bg hover:text-warning disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <MoveRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-sm text-text-muted">
      <span>Showing {cases.length} of 247 cases</span>
      <div className="flex gap-1">
        {[1, 2, 3].map((page) => (
          <button
            key={page}
            type="button"
            className={`h-7 min-w-7 rounded border px-2 text-xs ${
              page === 1
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text-secondary"
            }`}
          >
            {page}
          </button>
        ))}
      </div>
    </div>
  </Card>
);

const DashboardCharts = () => {
  const statusSlices = [
    { label: "Completed", value: 189, color: "#1A7F4B" },
    { label: "In Progress", value: 41, color: "#2550A0" },
    { label: "Manual", value: 12, color: "#D4952A" },
    { label: "Failed", value: 5, color: "#C0392B" },
  ];

  return (
    <div className="mb-6 grid gap-4 xl:grid-cols-2">
      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-md font-semibold">Disbursement Volume</h2>
          <p className="text-sm text-text-muted">Hourly processing trend</p>
        </div>
        <div className="h-56 p-5">
          <svg viewBox="0 0 520 180" className="h-full w-full">
            {[0, 1, 2, 3, 4].map((line) => (
              <line
                key={line}
                x1="38"
                x2="500"
                y1={24 + line * 30}
                y2={24 + line * 30}
                stroke="#DDE1E9"
              />
            ))}
            <polyline
              points="38,132 104,122 170,100 236,72 302,62 368,44 434,36 500,28"
              fill="none"
              stroke="#2550A0"
              strokeWidth="3"
            />
            <polyline
              points="38,125 104,116 170,108 236,88 302,78 368,58 434,52 500,43"
              fill="none"
              stroke="#B8BEC9"
              strokeDasharray="6 5"
              strokeWidth="2"
            />
            {["6AM", "7AM", "8AM", "9AM", "10AM", "11AM", "12PM", "1PM"].map(
              (label, index) => (
                <text
                  key={label}
                  x={38 + index * 66}
                  y="166"
                  textAnchor="middle"
                  className="fill-text-muted text-[10px]"
                >
                  {label}
                </text>
              )
            )}
          </svg>
        </div>
      </Card>

      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-md font-semibold">Case Status Breakdown</h2>
          <p className="text-sm text-text-muted">Current main table snapshot</p>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-[180px_1fr]">
          <div className="relative flex aspect-square items-center justify-center rounded-full bg-[conic-gradient(#1A7F4B_0_76%,#2550A0_76%_92%,#D4952A_92%_97%,#C0392B_97%)]">
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-surface">
              <span className="font-mono text-2xl font-bold">247</span>
              <span className="text-xs text-text-muted">Total</span>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-3">
            {statusSlices.map((slice) => (
              <div key={slice.label} className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-sm font-medium">{slice.label}</span>
                <span className="ml-auto font-mono text-sm text-text-secondary">
                  {slice.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

const BotFleet = () => (
  <Card>
    <div className="flex items-center justify-between border-b border-border px-5 py-4">
      <h2 className="text-md font-semibold">Bot Fleet Health</h2>
      <div className="flex gap-2">
        <Badge status="completed" />
        <Badge status="failed" />
      </div>
    </div>
    <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
      {bots.map((bot) => (
        <div
          key={bot.name}
          className={`rounded-lg border p-4 ${botStatusConfig[bot.status]}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-sm font-semibold">{bot.name}</div>
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold capitalize">
              {bot.status}
            </span>
          </div>
          <div className="mt-3 font-mono text-2xl font-bold">{bot.stat}</div>
          <div className="text-xs font-medium">{bot.label}</div>
          <div className="mt-3 h-1.5 rounded-full bg-white/70">
            <div
              className="h-full rounded-full bg-current"
              style={{
                width:
                  bot.status === "offline"
                    ? "0%"
                    : bot.status === "warning"
                      ? "45%"
                      : "78%",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  </Card>
);

const ActivityFeed = () => (
  <Card>
    <div className="flex items-center justify-between border-b border-border px-5 py-4">
      <h2 className="text-md font-semibold">Recent Activity</h2>
      <Button variant="ghost">View all</Button>
    </div>
    <div className="divide-y divide-border">
      {activity.map((item) => (
        <div key={`${item.text}-${item.time}`} className="flex gap-3 px-5 py-4">
          <span
            className={`mt-1 h-2 w-2 rounded-full ${
              item.type === "success"
                ? "bg-success"
                : item.type === "warning"
                  ? "bg-warning"
                  : item.type === "error"
                    ? "bg-error"
                    : "bg-info"
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">{item.text}</div>
            <div className="text-xs text-text-muted">{item.meta}</div>
          </div>
          <div className="font-mono text-xs text-text-muted">{item.time}</div>
        </div>
      ))}
    </div>
  </Card>
);

const EmptyState = ({ title }) => (
  <Card>
    <div className="flex min-h-[320px] flex-col items-center justify-center px-5 py-12 text-center text-text-muted">
      <Database className="mb-3 h-10 w-10 opacity-40" />
      <div className="text-md font-semibold text-text-secondary">
        {title} module is ready for backend integration
      </div>
      <p className="mt-2 max-w-lg">
        The route and shell are in place. The next step is connecting this
        section to MS SQL Server APIs for live data, exports, and audit entries.
      </p>
    </div>
  </Card>
);

const PortalDashboard = ({ page = "dashboard" }) => {
  const [cases, setCases] = useState(initialCases);

  const counts = useMemo(
    () => ({
      total: cases.length,
      completed: cases.filter((item) => item.status === "completed").length,
      inProgress: cases.filter((item) => item.status === "inprogress").length,
      manual: cases.filter((item) => item.status === "hold").length,
      pending: cases.filter((item) => item.status === "pending").length,
      failed: cases.filter((item) => item.status === "failed").length,
    }),
    [cases]
  );

  const queueCases = cases.filter((item) =>
    ["inprogress", "pending", "failed"].includes(item.status)
  );
  const worklistCases = cases.filter((item) => item.status === "hold");
  const copy = pageCopy[page] || pageCopy.dashboard;

  const handleManualPull = (loanId) => {
    setCases((currentCases) =>
      currentCases.map((item) =>
        item.loanId === loanId
          ? {
              ...item,
              status: "hold",
              bot: "MANUAL-OPS",
              stage: "Manual Processing",
              sla: "Manual",
              updated: "Now",
            }
          : item
      )
    );
  };

  if (!["dashboard", "monitor", "queue", "worklist"].includes(page)) {
    return (
      <>
        <PageHeader title={copy.title} subtitle={copy.subtitle}>
          <Button icon={Download}>Export</Button>
        </PageHeader>
        <EmptyState title={copy.title} />
      </>
    );
  }

  if (page === "monitor") {
    return (
      <>
        <PageHeader title={copy.title} subtitle={copy.subtitle}>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-success-bg px-3 text-sm font-semibold text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            Live
          </span>
          <Button icon={PauseCircle}>Halt All</Button>
        </PageHeader>
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-error/20 bg-error-bg px-4 py-3 text-error">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>
            <strong>BOT-DISB-02 is down.</strong> 12 cases are affected and have
            been re-queued to BOT-DISB-01.
          </span>
        </div>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Bots Running" value="5" sub="1 offline" icon={Activity} variant="primary" />
          <KpiCard title="API Calls / hr" value="1,247" sub="Normal throughput" icon={Zap} variant="success" />
          <KpiCard title="Queue Depth" value="18" sub="Disbursement queue" icon={Database} variant="warning" />
          <KpiCard title="SLA Alerts" value="3" sub="Requires review" icon={AlertCircle} variant="error" />
        </div>
        <BotFleet />
      </>
    );
  }

  if (page === "queue") {
    return (
      <>
        <PageHeader title={copy.title} subtitle={copy.subtitle}>
          <Button icon={Filter}>Filter</Button>
          <Button icon={Download} variant="accent">
            Pull All Eligible
          </Button>
        </PageHeader>
        <CasesTable cases={queueCases} onManualPull={handleManualPull} />
      </>
    );
  }

  if (page === "worklist") {
    return (
      <>
        <PageHeader title={copy.title} subtitle={copy.subtitle}>
          <Button icon={RefreshCw} variant="primary">Refresh</Button>
        </PageHeader>
        <CasesTable
          cases={worklistCases}
          onManualPull={handleManualPull}
          showManualAction={false}
        />
      </>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-warning/20 bg-warning-bg px-4 py-3 text-warning">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          <strong>3 cases</strong> are approaching SLA breach in the next 2
          hours. Review required.
        </span>
        <Button variant="warning">Review Now</Button>
      </div>
      <PageHeader title={copy.title} subtitle={copy.subtitle}>
        <Button icon={Calendar}>Today</Button>
        <Button icon={PauseCircle}>Halt Bots</Button>
        <Button icon={RefreshCw} variant="primary">
          Refresh
        </Button>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard title="Total Cases" value="247" sub={`${counts.total} visible sample rows`} trend="↑ 8%" icon={FileText} variant="primary" />
        <KpiCard title="Completed" value="189" sub={`${counts.completed} sample completed`} trend="↑ 12%" icon={CheckCircle} variant="success" />
        <KpiCard title="In Processing" value="41" sub={`${counts.inProgress} active sample rows`} trend="↑ 3" icon={Clock} variant="warning" />
        <KpiCard title="Manual Queue" value="12" sub={`${counts.manual} manually held sample`} trend="↑ 5" icon={Hand} variant="error" />
        <KpiCard title="Pending Queue" value="18" sub={`${counts.pending} pending sample rows`} trend="7/8" icon={Bot} variant="info" />
        <KpiCard title="Avg Process Time" value="22m" sub="Target: 30m" trend="↓ 4m" icon={Timer} variant="primary" />
      </div>

      <DashboardCharts />
      <div className="mb-6 grid gap-4 xl:grid-cols-[1fr_360px]">
        <BotFleet />
        <ActivityFeed />
      </div>
      <CasesTable cases={cases} onManualPull={handleManualPull} />
    </>
  );
};

export default PortalDashboard;
