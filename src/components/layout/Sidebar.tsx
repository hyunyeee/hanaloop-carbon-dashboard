"use client";

import type { ComponentType } from "react";
import { BarChart3, FileText, Gauge, TableProperties, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type DashboardView, useDashboardStore } from "@/store/useDashboardStore";

const navItems: Array<{
  label: string;
  value: DashboardView;
  icon: ComponentType<{ className?: string }>;
}> = [
  {
    label: "Dashboard",
    value: "dashboard",
    icon: Gauge,
  },
  {
    label: "Data Import",
    value: "data-import",
    icon: Upload,
  },
  {
    label: "Emission Factors",
    value: "emission-factors",
    icon: TableProperties,
  },
  {
    label: "Reports",
    value: "reports",
    icon: FileText,
  },
];

export function Sidebar() {
  const activeView = useDashboardStore((state) => state.activeView);
  const setActiveView = useDashboardStore((state) => state.setActiveView);

  return (
    <aside className="flex min-h-screen w-72 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-950">Carbon Emissions</p>
            <p className="text-xs text-slate-500">Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-4 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.value;

          return (
            <Button
              key={item.value}
              type="button"
              variant="ghost"
              className={cn(
                "h-11 justify-start px-3 text-slate-600",
                isActive &&
                  "bg-emerald-50 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-800",
              )}
              onClick={() => setActiveView(item.value)}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </nav>
    </aside>
  );
}
