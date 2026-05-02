"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { EmissionTotalByMonth } from "@/types/emissions";

type MonthlyEmissionsChartProps = {
  data: EmissionTotalByMonth[];
};

const chartDataKey = "emissionTCO2e";

const formatTCO2e = (value: unknown) =>
  `${Number(value).toLocaleString("ko-KR", {
    maximumFractionDigits: 2,
  })} tCO₂e`;

export function MonthlyEmissionsChart({ data }: MonthlyEmissionsChartProps) {
  const [isMounted, setIsMounted] = useState(false);
  const chartData = data.map((item) => ({
    month: item.month,
    [chartDataKey]: item.emissionKgCO2e / 1000,
  }));

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="h-80 rounded-md bg-slate-50" />;
  }

  if (chartData.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
        No monthly emissions data
      </div>
    );
  }

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis
            tickFormatter={(value: number) => value.toLocaleString("ko-KR")}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            width={44}
          />
          <Tooltip formatter={(value) => formatTCO2e(value)} />
          <Bar dataKey={chartDataKey} name="Emissions" fill="#059669" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
