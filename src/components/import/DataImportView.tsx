import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DataImportView() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Data Import</h1>
        <p className="mt-2 text-sm text-slate-500">
          Activity data import flow will be added after the base dashboard is ready.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Data</CardTitle>
          <CardDescription>CSV upload and validation will be implemented later.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
            Import placeholder
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
