import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ReportsView() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Reports</h1>
        <p className="mt-2 text-sm text-slate-500">
          Generated emissions reports will be available here.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Workspace</CardTitle>
          <CardDescription>
            Report generation and export features will be implemented later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
            Reports placeholder
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
