import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { emissionFactors } from "@/data/seed";

export function EmissionFactorsView() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Emission Factors</h1>
        <p className="mt-2 text-sm text-slate-500">
          Emission factor management for electricity, materials, and transport.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Factor Library</CardTitle>
          <CardDescription>
            Local emission factors used for current dashboard calculations.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-y border-slate-200 bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase">
                <tr>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3 text-right">Factor</th>
                  <th className="px-6 py-3">Unit</th>
                  <th className="px-6 py-3">Version</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emissionFactors.map((factor) => (
                  <tr key={factor.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium whitespace-nowrap text-slate-950">
                      {factor.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                      {factor.description}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap text-slate-600">
                      {factor.factor.toLocaleString("ko-KR", {
                        maximumFractionDigits: 3,
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                      {factor.factorUnit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">{factor.version}</td>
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
