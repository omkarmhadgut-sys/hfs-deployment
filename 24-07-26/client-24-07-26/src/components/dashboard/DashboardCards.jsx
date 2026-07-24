import { FileText, CheckCircle, Hand, Clock, Filter } from "lucide-react";

const cards = [
  {
    key: "total",
    title: "Total Cases",
    icon: FileText,
  },
  {
    key: "completed",
    title: "Completed Cases",
    icon: CheckCircle,
  },
  {
    key: "unassigned",
    title: "Manually Pulled Cases",
    icon: CheckCircle,
  },
  {
    key: "available",
    title: "Requested For Pull",
    icon: Hand,
  },
  {
    key: "inProgress",
    title: "In Progress",
    icon: Clock,
  },
];

export default function DashboardCards({ stats, activeCard, onCardClick }) {
  return (
    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeCard === card.key;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onCardClick?.(card.key)}
            className={`text-left rounded-xl border p-5 transition-all duration-200 cursor-pointer relative overflow-hidden group ${
              isActive
                ? "border-indigo-500 bg-indigo-50/60 shadow-md ring-2 ring-indigo-500/20"
                : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/60 shadow-xs"
            }`}
          >
            {isActive && (
              <span className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">
                <Filter className="h-2.5 w-2.5" /> Active
              </span>
            )}

            <div className="flex items-center justify-between">
              <div
                className={`p-2 rounded-lg ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600"
                } transition-colors`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                {stats?.[card.key] ?? 0}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span
                className={`text-sm font-semibold ${
                  isActive ? "text-indigo-900" : "text-slate-600"
                }`}
              >
                {card.title}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
