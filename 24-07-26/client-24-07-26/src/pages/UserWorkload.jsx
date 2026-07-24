import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Users } from "lucide-react";

export default function UserWorkload() {
  const svgRef = useRef(null);

  const [teamData, setTeamData] = useState([
    { name: "Rahul S.", active: 18, color: "#6366f1" },
    { name: "Priya K.", active: 14, color: "#6366f1" },
    { name: "Amit M.", active: 22, color: "#6366f1" },
    { name: "Sneha J.", active: 9, color: "#6366f1" },
  ]);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 320;
    const height = 180;
    const margin = { top: 10, right: 40, bottom: 10, left: 60 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("width", width).attr("height", height);

    const xScale = d3
      .scaleLinear()
      .domain([0, d3.max(teamData, (d) => d.active)])
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleBand()
      .domain(teamData.map((d) => d.name))
      .range([margin.top, height - margin.bottom])
      .padding(0.3);

    const g = svg.append("g");

    // Render Names
    g.selectAll(".name-label")
      .data(teamData)
      .enter()
      .append("text")
      .attr("x", margin.left - 8)
      .attr("y", (d) => yScale(d.name) + yScale.bandwidth() / 2 + 4)
      .attr("text-anchor", "end")
      .attr("class", "text-slate-600 font-medium text-xs")
      .text((d) => d.name);

    // Render Bars with Grow Animation
    g.selectAll("rect")
      .data(teamData)
      .enter()
      .append("rect")
      .attr("x", margin.left)
      .attr("y", (d) => yScale(d.name))
      .attr("height", yScale.bandwidth())
      .attr("fill", (d) => d.color)
      .attr("rx", 3)
      .attr("width", 0) // Start at zero width for animation
      .transition()
      .duration(800)
      .delay((_, i) => i * 100)
      .ease(d3.easeCubicOut)
      .attr("width", (d) => xScale(d.active) - margin.left);

    // Render Numbers at the end of bars
    g.selectAll(".val-label")
      .data(teamData)
      .enter()
      .append("text")
      .attr("x", (d) => xScale(d.active) + 8)
      .attr("y", (d) => yScale(d.name) + yScale.bandwidth() / 2 + 4)
      .attr("opacity", 0)
      //   .className("text-slate-900 font-bold text-xs")
      .attr("class", "text-slate-900 font-bold text-xs")
      .text((d) => d.active)
      .transition()
      .delay((_, i) => i * 100 + 600)
      .duration(300)
      .attr("opacity", 1);
  }, [teamData]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Active Allocations
          </h2>
          <p className="text-[11px] text-slate-400">
            Manual verification breakdown per user
          </p>
        </div>
        <Users className="h-4 w-4 text-indigo-500" />
      </div>
      <svg ref={svgRef} />
    </div>
  );
}
