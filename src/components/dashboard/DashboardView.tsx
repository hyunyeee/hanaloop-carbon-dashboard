import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardView() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">
          Carbon emissions summary and activity overview will appear here.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Emissions</CardTitle>
            <CardDescription>Calculation placeholder</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-20 rounded-md border border-dashed border-slate-300 bg-slate-50" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activity Types</CardTitle>
            <CardDescription>Electricity, materials, transport</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-20 rounded-md border border-dashed border-slate-300 bg-slate-50" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Reporting Period</CardTitle>
            <CardDescription>Monthly view placeholder</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-20 rounded-md border border-dashed border-slate-300 bg-slate-50" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Emissions Trend</CardTitle>
          <CardDescription>Chart area will be added in a later step.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-72 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
            Chart placeholder
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
