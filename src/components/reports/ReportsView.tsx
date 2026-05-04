"use client";

import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activities as seedActivities, emissionFactors as seedEmissionFactors } from "@/data/seed";
import {
  calculateEmissions,
  getEmissionSummaryByType,
  getMonthlyEmissionSummary,
  getTopEmissionSource,
  getTotalEmissionKgCO2e,
  getTotalEmissionTCO2e,
} from "@/lib/emissions";
import { fetchActivities, fetchEmissionFactors } from "@/lib/supabase-emissions";
import type { Activity, ActivityType, EmissionFactor } from "@/types/emissions";

const numberFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
});

const percentFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 1,
});

type DataSource = "supabase" | "seed";

function formatTCO2e(emissionKgCO2e: number): string {
  return `${numberFormatter.format(getTotalEmissionTCO2e(emissionKgCO2e))} tCO₂e`;
}

function getShare(emissionKgCO2e: number, totalEmissionKgCO2e: number): string {
  if (totalEmissionKgCO2e === 0) {
    return "0";
  }

  return percentFormatter.format((emissionKgCO2e / totalEmissionKgCO2e) * 100);
}

function getRiskMessage(topSourceType: ActivityType | undefined): string {
  switch (topSourceType) {
    case "원소재":
      return "원소재가 가장 큰 배출원입니다. 구매 품목별 배출계수 관리, 대체 소재 검토, 주요 공급사별 사용량 추적을 우선 관리 포인트로 두는 것이 좋습니다.";
    case "전기":
      return "전기 사용이 가장 큰 배출원입니다. 월별 사용량 변동을 모니터링하고, 피크 사용 구간 절감과 재생에너지 전환 가능성을 검토하는 것이 좋습니다.";
    case "운송":
      return "운송 활동이 가장 큰 배출원입니다. 운송 거리, 적재 효율, 운송 수단별 배출 차이를 함께 관리하면 감축 기회를 찾기 쉽습니다.";
    default:
      return "현재 데이터에서는 주요 배출원을 특정하기 어렵습니다. 활동 데이터와 배출계수 매칭 상태를 먼저 확인하는 것이 좋습니다.";
  }
}

export function ReportsView() {
  const [activities, setActivities] = useState<Activity[]>(seedActivities);
  const [emissionFactors, setEmissionFactors] = useState<EmissionFactor[]>(seedEmissionFactors);
  const [dataSource, setDataSource] = useState<DataSource>("seed");
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadReportData() {
      setFallbackMessage(null);

      try {
        const [supabaseActivities, supabaseEmissionFactors] = await Promise.all([
          fetchActivities(),
          fetchEmissionFactors(),
        ]);

        if (!isCurrent) {
          return;
        }

        if (supabaseActivities.length > 0 && supabaseEmissionFactors.length > 0) {
          setActivities(supabaseActivities);
          setEmissionFactors(supabaseEmissionFactors);
          setDataSource("supabase");
          return;
        }

        setActivities(seedActivities);
        setEmissionFactors(seedEmissionFactors);
        setDataSource("seed");
        setFallbackMessage("Supabase data is empty. This report is based on seed data.");
      } catch (error) {
        if (!isCurrent) {
          return;
        }

        console.error("[ReportsView] Falling back to seed report data", error);
        setActivities(seedActivities);
        setEmissionFactors(seedEmissionFactors);
        setDataSource("seed");
        setFallbackMessage(
          error instanceof Error
            ? `${error.message} This report is based on seed data.`
            : "Failed to load Supabase data. This report is based on seed data.",
        );
      }
    }

    loadReportData();

    return () => {
      isCurrent = false;
    };
  }, []);

  const report = useMemo(() => {
    const calculatedEmissions = calculateEmissions(activities, emissionFactors);
    const totalEmissionKgCO2e = getTotalEmissionKgCO2e(calculatedEmissions);
    const topSource = getTopEmissionSource(calculatedEmissions);
    const monthlySummary = getMonthlyEmissionSummary(calculatedEmissions);
    const typeSummary = getEmissionSummaryByType(calculatedEmissions);
    const highestMonth = monthlySummary.reduce<(typeof monthlySummary)[number] | null>(
      (highest, current) => {
        if (!highest || current.emissionKgCO2e > highest.emissionKgCO2e) {
          return current;
        }

        return highest;
      },
      null,
    );
    const unmatchedRecords = calculatedEmissions.filter((emission) => emission.factor === 0);
    const electricitySummary = typeSummary.find((summary) => summary.type === "전기");
    const materialSummary = typeSummary.find((summary) => summary.type === "원소재");
    const sortedTypeSummary = [...typeSummary].sort((a, b) => b.emissionKgCO2e - a.emissionKgCO2e);
    const periodMonths = monthlySummary.map((summary) => summary.month);
    const reportPeriod =
      periodMonths.length > 0
        ? `${periodMonths[0]} ~ ${periodMonths[periodMonths.length - 1]}`
        : "분석 가능한 기간 없음";

    return {
      calculatedEmissions,
      electricitySummary,
      highestMonth,
      materialSummary,
      reportPeriod,
      sortedTypeSummary,
      topSource,
      totalEmissionKgCO2e,
      unmatchedRecords,
    };
  }, [activities, emissionFactors]);

  const topSourceShare = getShare(
    report.topSource?.emissionKgCO2e ?? 0,
    report.totalEmissionKgCO2e,
  );
  const materialShare = getShare(
    report.materialSummary?.emissionKgCO2e ?? 0,
    report.totalEmissionKgCO2e,
  );
  const electricityShare = getShare(
    report.electricitySummary?.emissionKgCO2e ?? 0,
    report.totalEmissionKgCO2e,
  );

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Reports</h1>
        <p className="mt-2 text-sm text-slate-500">
          Management-ready narrative summary based on calculated PCF activity data.
        </p>
      </div>

      {fallbackMessage && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {fallbackMessage}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
          <CardDescription>Reporting period: {report.reportPeriod}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6 text-slate-600">
          <p>
            전체 기간의 총 배출량은{" "}
            <span className="font-semibold text-slate-950">
              {formatTCO2e(report.totalEmissionKgCO2e)}
            </span>
            입니다.
          </p>
          <p>
            가장 배출량이 큰 활동 유형은{" "}
            <span className="font-semibold text-slate-950">{report.topSource?.type ?? "-"}</span>
            이며, 전체 배출량의{" "}
            <span className="font-semibold text-slate-950">{topSourceShare}%</span>를 차지합니다.
          </p>
          <p>
            최고 배출 월은{" "}
            <span className="font-semibold text-slate-950">
              {report.highestMonth?.month ?? "-"}
            </span>
            이며, 해당 월에{" "}
            <span className="font-semibold text-slate-950">
              {formatTCO2e(report.highestMonth?.emissionKgCO2e ?? 0)}
            </span>
            가 발생했습니다.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Key Findings</CardTitle>
            <CardDescription>Highlights for management review.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-6 text-slate-600">
              <li>
                원소재가 전체 배출량의{" "}
                <span className="font-semibold text-slate-950">{materialShare}%</span>를 차지합니다.
              </li>
              <li>
                가장 높은 월은{" "}
                <span className="font-semibold text-slate-950">
                  {report.highestMonth?.month ?? "-"}
                </span>
                이며,{" "}
                <span className="font-semibold text-slate-950">
                  {formatTCO2e(report.highestMonth?.emissionKgCO2e ?? 0)}
                </span>
                가 발생했습니다.
              </li>
              <li>
                전기 배출량은 전체 대비{" "}
                <span className="font-semibold text-slate-950">{electricityShare}%</span>{" "}
                수준입니다.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk & Opportunity</CardTitle>
            <CardDescription>Recommended focus based on the largest source.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-6 text-slate-600">
            <p>{getRiskMessage(report.topSource?.type)}</p>
            <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Source ranking
              </p>
              <p className="mt-2 text-sm text-slate-700">
                {report.sortedTypeSummary
                  .map(
                    (summary) =>
                      `${summary.type} ${getShare(
                        summary.emissionKgCO2e,
                        report.totalEmissionKgCO2e,
                      )}%`,
                  )
                  .join(" · ")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Quality Notes</CardTitle>
          <CardDescription>Input coverage and factor matching status.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 text-sm md:grid-cols-3">
            <div className="rounded-md border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Records</p>
              <p className="mt-2 font-semibold text-slate-950">
                {activities.length.toLocaleString("ko-KR")} rows
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Factor matching
              </p>
              <p className="mt-2 font-semibold text-slate-950">
                {report.unmatchedRecords.length === 0
                  ? "All records matched"
                  : `${report.unmatchedRecords.length.toLocaleString("ko-KR")} unmatched rows`}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Data source
              </p>
              <p className="mt-2 font-semibold text-slate-950">
                {dataSource === "supabase" ? "Supabase" : "Seed fallback"}
              </p>
            </div>
          </div>
          {report.unmatchedRecords.length > 0 && (
            <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              일부 활동 데이터가 배출계수와 매칭되지 않아 0 kgCO₂e로 계산되었습니다. Type과
              Description 값을 확인하세요.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
