import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { RefreshCw, Activity } from "lucide-react";

export default function DisbursementMetricsPulse() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  // High-level absolute metrics (Mirroring your backend API returns)
  const [rawData, setRawData] = useState({
    completed: 310,
    failed: 45,
    manual: 95,
  });

  const [activeSegment, setActiveSegment] = useState({
    label: "Total Today",
    value: 310 + 45 + 95,
    color: "#475569",
  });

  useEffect(() => {
    if (!svgRef.current) return;

    const total = rawData.completed + rawData.failed + rawData.manual;

    // Transform raw figures to an array structure for D3 Layout calculation
    const chartData = [
      { name: "STP Completed", value: rawData.completed, color: "#10b981" },
      { name: "Automated Failures", value: rawData.failed, color: "#f43f5e" },
      { name: "Manual Queue", value: rawData.manual, color: "#f59e0b" },
    ];

    // Setup Dimensions
    const width = 260;
    const height = 260;
    const radius = Math.min(width, height) / 2;
    const innerRadius = radius - 24; // Thickness of the donut ring

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear viewport before rebuilding

    const g = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    // 1. Setup Generators
    const pie = d3
      .pie()
      .value((d) => d.value)
      .sort(null);

    const arc = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(radius)
      .cornerRadius(4); // Soft modern corners

    // Arc definition for hover pop-out animation
    const arcHover = d3
      .arc()
      .innerRadius(innerRadius)
      .outerRadius(radius + 6)
      .cornerRadius(4);

    // 2. Render Path Elements
    const path = g
      .selectAll("path")
      .data(pie(chartData))
      .enter()
      .append("path")
      .attr("fill", (d) => d.data.color)
      .attr("cursor", "pointer")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", "3px");

    // 3. ENTER ANIMATION (Smooth rotational draw effect)
    path
      .transition()
      .duration(850)
      .ease(d3.easeCubicOut)
      .attrTween("d", function (d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function (t) {
          return arc(interpolate(t));
        };
      });

    // 4. INTERACTIVE HOVER ACTIONS (Sleek fluid scale transitions)
    path.on("mouseenter", function (event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .ease(d3.easeQuadOut)
        .attr("d", arcHover);

      setActiveSegment({
        label: d.data.name,
        value: d.data.value,
        color: d.data.color,
      });
    });

    path.on("mouseleave", function () {
      d3.select(this)
        .transition()
        .duration(250)
        .ease(d3.easeQuadOut)
        .attr("d", arc);

      setActiveSegment({
        label: "Total Today",
        value: total,
        color: "#475569",
      });
    });
  }, [rawData]);

  return (
    <div
      className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      ref={containerRef}
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Automation Health Pulse
          </h2>
          <p className="text-xs text-slate-500">
            Live operational split for todays processed cases
          </p>
        </div>
        <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-400">
          <Activity className="h-4 w-4 animate-pulse text-emerald-500" />
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-around gap-8 py-2">
        {/* Ring Chart Container */}
        <div className="relative" style={{ width: 260, height: 260 }}>
          <svg ref={svgRef} />

          {/* Animated Absolute Centered Text Dashboard Panel */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center transform translate-y-1">
            <span
              className="text-xs font-semibold uppercase tracking-wider transition-colors duration-200"
              style={{ color: activeSegment.color }}
            >
              {activeSegment.label}
            </span>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 animate-fade-in">
              {activeSegment.value}
            </span>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5">
              Cases
            </span>
          </div>
        </div>

        {/* Clean Minimalist Legend */}
        <div className="space-y-4 w-full md:w-auto min-w-[180px]">
          <div className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition duration-150">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#10b981]" />
              <span className="text-xs font-medium text-slate-600">
                STP Completed
              </span>
            </div>
            <span className="text-xs font-bold text-slate-900">
              {rawData.completed}
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition duration-150">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#f43f5e]" />
              <span className="text-xs font-medium text-slate-600">
                Automated Failures
              </span>
            </div>
            <span className="text-xs font-bold text-slate-900">
              {rawData.failed}
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition duration-150">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#f59e0b]" />
              <span className="text-xs font-medium text-slate-600">
                Manual Queue
              </span>
            </div>
            <span className="text-xs font-bold text-slate-900">
              {rawData.manual}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
