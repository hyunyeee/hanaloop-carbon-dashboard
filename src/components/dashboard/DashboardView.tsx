import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activities, emissionFactors } from "@/data/seed";
import {
  calculateEmissions,
  getTopEmissionSource,
  getTotalEmissionKgCO2e,
  getTotalEmissionTCO2e,
} from "@/lib/emissions";

const calculatedEmissions = calculateEmissions(activities, emissionFactors);
const totalEmissionKgCO2e = getTotalEmissionKgCO2e(calculatedEmissions);
const totalEmissionTCO2e = getTotalEmissionTCO2e(totalEmissionKgCO2e);
const topSource = getTopEmissionSource(calculatedEmissions);

const numberFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
});

export function DashboardView() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">
          Carbon emissions summary calculated from local seed data.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Emissions</CardTitle>
            <CardDescription>Calculated total emissions</CardDescription>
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
              {numberFormatter.format(topSource?.emissionKgCO2e ?? 0)} kgCO₂e
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Records</CardTitle>
            <CardDescription>Original activity records</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-slate-950">
              {activities.length.toLocaleString("ko-KR")}
            </p>
            <p className="mt-1 text-sm text-slate-500">rows</p>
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
                {calculatedEmissions.map((emission) => (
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
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
