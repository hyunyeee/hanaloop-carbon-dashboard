"use client";

import Papa from "papaparse";
import type { ChangeEvent } from "react";
import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { replaceActivities } from "@/lib/supabase-emissions";
import { useDashboardStore } from "@/store/useDashboardStore";
import type { Activity, ActivityType } from "@/types/emissions";

type CsvActivityRow = {
  "일자(원본)"?: string;
  "활동 유형"?: string;
  설명?: string;
  량?: string;
  단위?: string;
};

const requiredColumns: Array<keyof CsvActivityRow> = [
  "일자(원본)",
  "활동 유형",
  "설명",
  "량",
  "단위",
];
const activityTypes: ActivityType[] = ["전기", "원소재", "운송"];

function validateActivityType(value: string): ActivityType {
  if (activityTypes.includes(value as ActivityType)) {
    return value as ActivityType;
  }

  throw new Error(`지원하지 않는 활동 유형입니다: ${value}`);
}

function parseCsvRows(rows: CsvActivityRow[], fields?: string[]): Activity[] {
  const missingColumns = requiredColumns.filter((column) => !fields?.includes(column));

  if (missingColumns.length > 0) {
    throw new Error(`필수 컬럼이 누락되었습니다: ${missingColumns.join(", ")}`);
  }

  return rows
    .filter((row) => requiredColumns.some((column) => row[column]?.trim()))
    .map((row, index) => {
      const amount = Number(row["량"]);

      if (!Number.isFinite(amount)) {
        throw new Error(`${index + 1}번째 데이터의 량 값이 숫자가 아닙니다.`);
      }

      return {
        id: crypto.randomUUID(),
        date: row["일자(원본)"]?.trim() ?? "",
        type: validateActivityType(row["활동 유형"]?.trim() ?? ""),
        description: row["설명"]?.trim() ?? "",
        amount,
        unit: row["단위"]?.trim() ?? "",
      };
    });
}

export function DataImportView() {
  const refreshDashboardData = useDashboardStore((state) => state.refreshDashboardData);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    setErrorMessage(null);
    setSuccessMessage(null);

    if (!file) {
      return;
    }

    setIsUploading(true);

    Papa.parse<CsvActivityRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (result) => {
        try {
          const parsedActivities = parseCsvRows(result.data, result.meta.fields);

          if (parsedActivities.length === 0) {
            throw new Error("저장할 유효한 데이터가 없습니다.");
          }

          const importedCount = await replaceActivities(parsedActivities);

          setSuccessMessage(
            `${importedCount.toLocaleString("ko-KR")} rows imported. Previous activity data was replaced.`,
          );
          window.sessionStorage.removeItem("carbon-dashboard:data:v1");
          refreshDashboardData();
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : "CSV 업로드에 실패했습니다.");
        } finally {
          setIsUploading(false);
          event.target.value = "";
        }
      },
      error: (error) => {
        setErrorMessage(error.message);
        setIsUploading(false);
        event.target.value = "";
      },
    });
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Data Import</h1>
        <p className="mt-2 text-sm text-slate-500">
          Upload the provided CSV activity data without manual preprocessing.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Data</CardTitle>
          <CardDescription>
            CSV rows are parsed in the browser and saved directly to Supabase activities.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-950">CSV upload</p>
                <p className="mt-1 text-sm text-slate-500">
                  Required columns: 일자(원본), 활동 유형, 설명, 량, 단위
                </p>
              </div>
              <label
                className={
                  isUploading
                    ? "inline-flex h-10 cursor-not-allowed items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-400"
                    : "inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-950 shadow-sm transition-colors hover:bg-slate-100"
                }
              >
                {isUploading ? "Uploading..." : "Choose CSV"}
                <input
                  className="sr-only"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
              </label>
            </div>
          </div>

          {successMessage && (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {successMessage}
            </p>
          )}
          {errorMessage && (
            <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
