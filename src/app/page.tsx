"use client";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { EmissionFactorsView } from "@/components/factors/EmissionFactorsView";
import { DataImportView } from "@/components/import/DataImportView";
import { Sidebar } from "@/components/layout/Sidebar";
import { ReportsView } from "@/components/reports/ReportsView";
import { useDashboardStore } from "@/store/useDashboardStore";

export default function Home() {
  const activeView = useDashboardStore((state) => state.activeView);

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView />;
      case "data-import":
        return <DataImportView />;
      case "emission-factors":
        return <EmissionFactorsView />;
      case "reports":
        return <ReportsView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-7xl px-8 py-8">{renderView()}</div>
        </main>
      </div>
    </div>
  );
}
