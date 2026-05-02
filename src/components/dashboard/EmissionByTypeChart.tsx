"use client";

import { useEffect, useState } from "react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import type { EmissionTotalByType } from "@/types/emissions";

type EmissionByTypeChartProps = {
  data: EmissionTotalByType[];
};

const chartColors = ["#059669", "#2563eb", "#f59e0b"];

const formatTCO2e = (value: unknown) =>
  `${Number(value).toLocaleString("ko-KR", {
    maximumFractionDigits: 2,
  })} tCO₂e`;

export function EmissionByTypeChart({ data }: EmissionByTypeChartProps) {
  const [isMounted, setIsMounted] = useState(false);
  const chartData = data
    .map((item) => ({
      name: item.type,
      value: item.emissionKgCO2e / 1000,
    }))
    .filter((item) => item.value > 0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="h-80 rounded-md bg-slate-50" />;
  }

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
        No emissions by source data
      </div>
    );
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={64}
            outerRadius={104}
            paddingAngle={2}
          >
            {chartData.map((entry, index) => (
              <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatTCO2e(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
