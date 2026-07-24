import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { TrendingUp } from "lucide-react";

export default function IngestionVelocity() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);

  // Example hourly breakdown of ingested cases today
  const [hourlyData, setHourlyData] = useState([
    { hour: "09:00", cases: 25 },
    { hour: "10:00", cases: 42 },
    { hour: "11:00", cases: 35 },
    { hour: "12:00", cases: 65 },
    { hour: "13:00", cases: 48 },
    { hour: "14:00", cases: 82 },
    { hour: "15:00", cases: 90 },
    { hour: "16:00", cases: 74 },
  ]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth - 32;
    const height = 180;
    const margin = { top: 10, right: 10, bottom: 25, left: 30 };

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("width", width).attr("height", height);

    // Scales
    const xScale = d3
      .scalePoint()
      .domain(hourlyData.map((d) => d.hour))
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(hourlyData, (d) => d.cases) * 1.1])
      .range([height - margin.bottom, margin.top]);

    const g = svg.append("g");

    // Gradients
    const defs = svg.append("defs");
    const areaGrad = defs
      .append("linearGradient")
      .attr("id", "area-gradient")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");
    areaGrad
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#3b82f6")
      .attr("stop-opacity", 0.3);
    areaGrad
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#3b82f6")
      .attr("stop-opacity", 0.0);

    // Axes
    g.append("g")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(d3.axisBottom(xScale).tickSizeOuter(0))
      //   .className("text-slate-400 font-medium text-[10px]")
      .attr("class", "text-slate-400 font-medium text-[10px]")
      .select(".domain")
      .remove();

    g.append("g")
      .attr("transform", `translate(${margin.left}, 0)`)
      .call(
        d3
          .axisLeft(yScale)
          .ticks(4)
          .tickSize(-width + margin.left + margin.right),
      )
      .attr("class", "text-slate-300 stroke-dasharray-2")
      .selectAll("text")
      .attr("class", "text-slate-400 font-medium text-[10px]");

    svg.selectAll(".tick line").attr("stroke", "#f1f5f9");
    svg.select(".domain").remove();

    // Line & Area Generators
    const lineGen = d3
      .line()
      .x((d) => xScale(d.hour))
      .y((d) => yScale(d.cases))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area()
      .x((d) => xScale(d.hour))
      .y0(height - margin.bottom)
      .y1((d) => yScale(d.cases))
      .curve(d3.curveMonotoneX);

    // Animated Path Drawing
    const path = g
      .append("path")
      .datum(hourlyData)
      .attr("fill", "none")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2.5)
      .attr("d", lineGen);

    const totalLength = path.node().getTotalLength();

    path
      .attr("stroke-dasharray", totalLength + " " + totalLength)
      .attr("stroke-dashoffset", totalLength)
      .transition()
      .duration(1000)
      .ease(d3.easeCubicOut)
      .attr("stroke-dashoffset", 0);

    g.append("path")
      .datum(hourlyData)
      .attr("fill", "url(#area-gradient)")
      .attr("d", areaGen)
      .attr("opacity", 0)
      .transition()
      .delay(400)
      .duration(600)
      .attr("opacity", 1);

    // Interactive Hover Circles
    g.selectAll(".dot")
      .data(hourlyData)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d.hour))
      .attr("cy", (d) => yScale(d.cases))
      .attr("r", 0)
      .attr("fill", "#ffffff")
      .attr("stroke", "#3b82f6")
      .attr("stroke-width", 2)
      .attr("class", "cursor-pointer")
      .transition()
      .delay((_, i) => i * 50 + 500)
      .duration(300)
      .attr("r", 4);
  }, [hourlyData]);

  return (
    <div
      className="bg-white rounded-xl border border-slate-200 shadow-sm p-6"
      ref={containerRef}
    >
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Ingestion Velocity
          </h2>
          <p className="text-[11px] text-slate-400">
            Hour-by-hour operational arrival rates
          </p>
        </div>
        <TrendingUp className="h-4 w-4 text-blue-500" />
      </div>
      <svg ref={svgRef} className="overflow-visible" />
    </div>
  );
}
