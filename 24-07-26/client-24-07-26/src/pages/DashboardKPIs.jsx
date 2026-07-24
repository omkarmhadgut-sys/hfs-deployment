import React, { useEffect, useState, useRef } from "react";
import * as d3 from "d3";
import {
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Layers,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
} from "lucide-react";
import api from "@/api";

// --- D3 SPARKLINE COMPONENT ---
const Sparkline = ({ data, color, width = 120, height = 40 }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous renders

    // 1. Set up Scales
    const xScale = d3
      .scaleLinear()
      .domain([0, data.length - 1])
      .range([2, width - 2]);

    const yScale = d3
      .scaleLinear()
      .domain([d3.min(data), d3.max(data)])
      .range([height - 2, 2]);

    // 2. Define Line Generator
    const lineGenerator = d3
      .line()
      .x((_, i) => xScale(i))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    // 3. Define Gradient Area (Under the line)
    const areaGenerator = d3
      .area()
      .x((_, i) => xScale(i))
      .y0(height)
      .y1((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    // Add unique gradient IDs to prevent collisions
    const gradientId = `sparkline-grad-${Math.random()}`;
    const defs = svg.append("defs");

    const gradient = defs
      .append("linearGradient")
      .attr("id", gradientId)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    gradient
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", color)
      .attr("stop-opacity", 0.25);
    gradient
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", color)
      .attr("stop-opacity", 0.0);

    // 4. Render Area
    svg
      .append("path")
      .datum(data)
      .attr("d", areaGenerator)
      .attr("fill", `url(#${gradientId})`);

    // 5. Render Line
    svg
      .append("path")
      .datum(data)
      .attr("d", lineGenerator)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 2);
  }, [data, color, width, height]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      className="overflow-visible"
    />
  );
};

// --- MAIN KPI DASHBOARD VIEW ---
export default function DashboardKPIs() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock hourly trend data arrays for D3 Sparklines (Real apps would fetch arrays from the backend)
  const [trends, setTrends] = useState({
    received: [12, 19, 15, 22, 35, 42, 30, 45, 55, 62],
    stp: [75, 78, 80, 82, 85, 84, 86, 88, 87, 89],
    failed: [8, 7, 5, 6, 4, 3, 4, 3, 4, 2],
    manual: [5, 8, 12, 10, 15, 14, 18, 16, 13, 11],
  });

  const fetchKPIs = async () => {
    try {
      setLoading(true);
      const response = await api.get("/dashboard/daily-kpis");
      const result = await response.json();

      if (result.success) {
        setMetrics(result.data);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError("Failed to fetch operational metrics from backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKPIs();
    // Auto-refresh every 60 seconds for dynamic operation desk monitoring
    const interval = setInterval(fetchKPIs, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !metrics) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-8 w-8 text-slate-500 animate-spin" />
        <span className="ml-3 text-sm text-slate-500 font-medium">
          Compiling control desk metrics...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 text-red-700 rounded-lg max-w-2xl mx-auto my-8">
        <h3 className="font-bold text-base flex items-center">
          <AlertTriangle className="mr-2 h-5 w-5" /> Operational Data Error
        </h3>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Disbursement Control Center
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time automation health and straight-through processing metrics
          </p>
        </div>
        <button
          onClick={fetchKPIs}
          className="mt-3 sm:mt-0 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-50 transition duration-150 shadow-sm"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      {/* KPI Core Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Received */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Received Today
              </span>
              <h3 className="text-3xl font-bold text-slate-900">
                {metrics?.totalReceivedToday}
              </h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="flex justify-between items-end mt-6 pt-3 border-t border-slate-50">
            <div className="flex items-center text-xs text-emerald-600 font-medium">
              <ArrowUpRight className="h-4 w-4 mr-0.5" /> +12% vs yesterday
            </div>
            <Sparkline data={trends.received} color="#3b82f6" />
          </div>
        </div>

        {/* Card 2: STP Rate */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                STP Success Rate
              </span>
              <h3 className="text-3xl font-bold text-slate-900">
                {metrics?.straightThroughProcessingRate}%
              </h3>
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="flex justify-between items-end mt-6 pt-3 border-t border-slate-50">
            <div className="flex items-center text-xs text-emerald-600 font-medium">
              <ArrowUpRight className="h-4 w-4 mr-0.5" /> +1.4% target stability
            </div>
            <Sparkline data={trends.stp} color="#10b981" />
          </div>
        </div>

        {/* Card 3: Automation Failure Rate */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Automation Failures
              </span>
              <h3 className="text-3xl font-bold text-rose-600">
                {metrics?.automationFailureRate}%
              </h3>
            </div>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="flex justify-between items-end mt-6 pt-3 border-t border-slate-50">
            <div className="flex items-center text-xs text-rose-600 font-medium">
              <ArrowDownRight className="h-4 w-4 mr-0.5" /> -0.8% error decrease
            </div>
            <Sparkline data={trends.failed} color="#f43f5e" />
          </div>
        </div>

        {/* Card 4: Active Manual Queue */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Active Manual Queue
              </span>
              <h3 className="text-3xl font-bold text-amber-600">
                {metrics?.activeManualQueue}
              </h3>
            </div>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="flex justify-between items-end mt-6 pt-3 border-t border-slate-50">
            <div className="flex items-center text-xs text-slate-500 font-medium">
              Requires immediate action
            </div>
            <Sparkline data={trends.manual} color="#f59e0b" />
          </div>
        </div>
      </div>
    </div>
  );
}
