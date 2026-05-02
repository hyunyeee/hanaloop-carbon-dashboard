export type ActivityType = "전기" | "원소재" | "운송";

export type ActivityTypeFilter = "all" | ActivityType;

export type MonthFilter = "all" | string;

export type Activity = {
  id: string;
  date: string;
  type: ActivityType;
  description: string;
  amount: number;
  unit: string;
};

export type EmissionFactor = {
  id: string;
  type: ActivityType;
  description: string;
  factor: number;
  factorUnit: string;
  version: string;
};

export type CalculatedEmission = Activity & {
  factor: number;
  factorUnit: string;
  emissionKgCO2e: number;
};

export type EmissionTotalByMonth = {
  month: string;
  emissionKgCO2e: number;
};

export type EmissionTotalByType = {
  type: ActivityType;
  emissionKgCO2e: number;
};

export type DashboardFilters = {
  activityType: ActivityTypeFilter;
  month: MonthFilter;
};
