import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
          <CardDescription>Factor table and editing controls will be added later.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
            Emission factors placeholder
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
