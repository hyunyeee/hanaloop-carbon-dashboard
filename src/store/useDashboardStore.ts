import { create } from "zustand";
import type { ActivityTypeFilter, MonthFilter } from "@/types/emissions";

export type DashboardView = "dashboard" | "data-import" | "emission-factors" | "reports";

type DashboardState = {
  activeView: DashboardView;
  activityTypeFilter: ActivityTypeFilter;
  monthFilter: MonthFilter;
  setActiveView: (view: DashboardView) => void;
  setActivityTypeFilter: (activityType: ActivityTypeFilter) => void;
  setMonthFilter: (month: MonthFilter) => void;
};

export const useDashboardStore = create<DashboardState>((set) => ({
  activeView: "dashboard",
  activityTypeFilter: "all",
  monthFilter: "all",
  setActiveView: (view) => set({ activeView: view }),
  setActivityTypeFilter: (activityType) => set({ activityTypeFilter: activityType }),
  setMonthFilter: (month) => set({ monthFilter: month }),
}));
