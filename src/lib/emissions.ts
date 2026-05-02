import type {
  Activity,
  ActivityType,
  CalculatedEmission,
  DashboardFilters,
  EmissionFactor,
  EmissionTotalByMonth,
  EmissionTotalByType,
} from "@/types/emissions";

const createFactorKey = (type: ActivityType, description: string) => `${type}:${description}`;

export function calculateEmissions(
  activities: Activity[],
  emissionFactors: EmissionFactor[],
): CalculatedEmission[] {
  const factorMap = new Map(
    emissionFactors.map((factor) => [createFactorKey(factor.type, factor.description), factor]),
  );

  return activities.map((activity) => {
    const matchedFactor = factorMap.get(createFactorKey(activity.type, activity.description));
    const factor = matchedFactor?.factor ?? 0;

    return {
      ...activity,
      factor,
      factorUnit: matchedFactor?.factorUnit ?? "-",
      emissionKgCO2e: activity.amount * factor,
    };
  });
}

export function getTotalEmissionKgCO2e(emissions: CalculatedEmission[]): number {
  return emissions.reduce((total, emission) => total + emission.emissionKgCO2e, 0);
}

export function getTotalEmissionTCO2e(emissionKgCO2e: number): number {
  return emissionKgCO2e / 1000;
}

export function getEmissionTotalsByType(emissions: CalculatedEmission[]): EmissionTotalByType[] {
  const totals = new Map<ActivityType, number>();

  emissions.forEach((emission) => {
    totals.set(emission.type, (totals.get(emission.type) ?? 0) + emission.emissionKgCO2e);
  });

  return Array.from(totals, ([type, emissionKgCO2e]) => ({
    type,
    emissionKgCO2e,
  }));
}

export function getTopEmissionSource(emissions: CalculatedEmission[]): EmissionTotalByType | null {
  return getEmissionTotalsByType(emissions).reduce<EmissionTotalByType | null>(
    (topSource, current) => {
      if (!topSource || current.emissionKgCO2e > topSource.emissionKgCO2e) {
        return current;
      }

      return topSource;
    },
    null,
  );
}

export function getMonthlyEmissionTotals(emissions: CalculatedEmission[]): EmissionTotalByMonth[] {
  const totals = new Map<string, number>();

  emissions.forEach((emission) => {
    const month = emission.date.slice(0, 7);

    totals.set(month, (totals.get(month) ?? 0) + emission.emissionKgCO2e);
  });

  return Array.from(totals, ([month, emissionKgCO2e]) => ({
    month,
    emissionKgCO2e,
  })).sort((a, b) => a.month.localeCompare(b.month));
}

export function filterCalculatedEmissions(
  data: CalculatedEmission[],
  filters: DashboardFilters,
): CalculatedEmission[] {
  return data.filter((emission) => {
    const matchesActivityType =
      filters.activityType === "all" || emission.type === filters.activityType;
    const matchesMonth = filters.month === "all" || emission.date.startsWith(filters.month);

    return matchesActivityType && matchesMonth;
  });
}

export function getMonthlyEmissionSummary(data: CalculatedEmission[]): EmissionTotalByMonth[] {
  return getMonthlyEmissionTotals(data);
}

export function getEmissionSummaryByType(data: CalculatedEmission[]): EmissionTotalByType[] {
  return getEmissionTotalsByType(data);
}
