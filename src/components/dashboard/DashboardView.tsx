"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activities, emissionFactors } from "@/data/seed";
import {
  calculateEmissions,
  filterCalculatedEmissions,
  getEmissionSummaryByType,
  getMonthlyEmissionSummary,
  getTopEmissionSource,
  getTotalEmissionKgCO2e,
  getTotalEmissionTCO2e,
} from "@/lib/emissions";
import { useDashboardStore } from "@/store/useDashboardStore";
import type { ActivityTypeFilter, MonthFilter } from "@/types/emissions";
import { EmissionByTypeChart } from "./EmissionByTypeChart";
import { MonthlyEmissionsChart } from "./MonthlyEmissionsChart";

const calculatedEmissions = calculateEmissions(activities, emissionFactors);
const activityTypeOptions: Array<{ label: string; value: ActivityTypeFilter }> = [
  { label: "전체", value: "all" },
  { label: "전기", value: "전기" },
  { label: "원소재", value: "원소재" },
  { label: "운송", value: "운송" },
];
const monthOptions: MonthFilter[] = [
  "all",
  ...Array.from(new Set(calculatedEmissions.map((emission) => emission.date.slice(0, 7)))).sort(),
];

const numberFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
});

export function DashboardView() {
  const activityTypeFilter = useDashboardStore((state) => state.activityTypeFilter);
  const monthFilter = useDashboardStore((state) => state.monthFilter);
  const setActivityTypeFilter = useDashboardStore((state) => state.setActivityTypeFilter);
  const setMonthFilter = useDashboardStore((state) => state.setMonthFilter);

  const filteredEmissions = filterCalculatedEmissions(calculatedEmissions, {
    activityType: activityTypeFilter,
    month: monthFilter,
  });
  const totalEmissionKgCO2e = getTotalEmissionKgCO2e(filteredEmissions);
  const totalEmissionTCO2e = getTotalEmissionTCO2e(totalEmissionKgCO2e);
  const topSource = getTopEmissionSource(filteredEmissions);
  const monthlySummary = getMonthlyEmissionSummary(filteredEmissions);
  const typeSummary = getEmissionSummaryByType(filteredEmissions);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Carbon Emissions Dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">
          Track monthly PCF activity data and understand emissions by source.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter local calculated emissions data.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Activity Type</span>
              <select
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950 shadow-sm transition-colors outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={activityTypeFilter}
                onChange={(event) =>
                  setActivityTypeFilter(event.target.value as ActivityTypeFilter)
                }
              >
                {activityTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Month</span>
              <select
                className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-950 shadow-sm transition-colors outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                value={monthFilter}
                onChange={(event) => setMonthFilter(event.target.value)}
              >
                {monthOptions.map((month) => (
                  <option key={month} value={month}>
                    {month === "all" ? "전체" : month}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Emissions</CardTitle>
            <CardDescription>Filtered total emissions</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-slate-950">
              {numberFormatter.format(totalEmissionTCO2e)}
            </p>
            <p className="mt-1 text-sm text-slate-500">tCO₂e</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Source</CardTitle>
            <CardDescription>Highest emitting activity type</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-slate-950">{topSource?.type ?? "-"}</p>
            <p className="mt-1 text-sm text-slate-500">
              {numberFormatter.format((topSource?.emissionKgCO2e ?? 0) / 1000)} tCO₂e
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Records</CardTitle>
            <CardDescription>Filtered activity records</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-slate-950">
              {filteredEmissions.length.toLocaleString("ko-KR")}
            </p>
            <p className="mt-1 text-sm text-slate-500">rows</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Emissions</CardTitle>
            <CardDescription>Monthly total emissions in tCO₂e.</CardDescription>
          </CardHeader>
          <CardContent>
            <MonthlyEmissionsChart data={monthlySummary} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Emissions by Source</CardTitle>
            <CardDescription>Activity type share in tCO₂e.</CardDescription>
          </CardHeader>
          <CardContent>
            <EmissionByTypeChart data={typeSummary} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Data</CardTitle>
          <CardDescription>
            Emissions are calculated by matching type and description to local emission factors.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-y border-slate-200 bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Factor</th>
                  <th className="px-6 py-3 text-right">Emissions(kgCO₂e)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmissions.map((emission) => (
                  <tr key={emission.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">{emission.date}</td>
                    <td className="px-6 py-4 font-medium whitespace-nowrap text-slate-950">
                      {emission.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                      {emission.description}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-slate-600">
                      {emission.amount.toLocaleString("ko-KR")} {emission.unit}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-slate-600">
                      {emission.factor.toLocaleString("ko-KR", {
                        maximumFractionDigits: 3,
                      })}
                    </td>
                    <td className="px-6 py-4 text-right font-medium whitespace-nowrap text-slate-950">
                      {numberFormatter.format(emission.emissionKgCO2e)}
                    </td>
                  </tr>
                ))}
                {filteredEmissions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-400">
                      No activity data for the selected filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
