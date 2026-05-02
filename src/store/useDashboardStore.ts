import { create } from "zustand";

export type DashboardView = "dashboard" | "data-import" | "emission-factors" | "reports";

type DashboardState = {
  activeView: DashboardView;
  setActiveView: (view: DashboardView) => void;
};

export const useDashboardStore = create<DashboardState>((set) => ({
  activeView: "dashboard",
  setActiveView: (view) => set({ activeView: view }),
}));
