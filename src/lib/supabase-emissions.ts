import type { Activity, ActivityType, EmissionFactor } from "@/types/emissions";
import { getSupabaseClient } from "./supabase";

type ActivityRow = {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number | string;
  unit: string;
};

type EmissionFactorRow = {
  id: string;
  type: string;
  description: string;
  factor: number | string;
  factor_unit: string | null;
  version: string;
};

type ActivityInsertRow = {
  date: string;
  type: ActivityType;
  description: string;
  amount: number;
  unit: string;
};

const activityTypes: ActivityType[] = ["전기", "원소재", "운송"];

function toActivityType(value: string): ActivityType {
  if (activityTypes.includes(value as ActivityType)) {
    return value as ActivityType;
  }

  throw new Error(`Unsupported activity type: ${value}`);
}

function toNumber(value: number | string): number {
  const numberValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numberValue)) {
    throw new Error(`Invalid numeric value: ${value}`);
  }

  return numberValue;
}

function mapActivityRow(row: ActivityRow): Activity {
  return {
    id: row.id,
    date: row.date,
    type: toActivityType(row.type),
    description: row.description,
    amount: toNumber(row.amount),
    unit: row.unit,
  };
}

function mapEmissionFactorRow(row: EmissionFactorRow): EmissionFactor {
  return {
    id: row.id,
    type: toActivityType(row.type),
    description: row.description,
    factor: toNumber(row.factor),
    factorUnit: row.factor_unit ?? "",
    version: row.version,
  };
}

export async function fetchActivities(): Promise<Activity[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("activities")
    .select("id,date,type,description,amount,unit")
    .order("date", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as ActivityRow[]).map(mapActivityRow);
}

export async function fetchEmissionFactors(): Promise<EmissionFactor[]> {
  const supabase = getSupabaseClient();
  const { data, error, status, statusText } = await supabase
    .from("emission_factors")
    .select("id,type,description,factor,factor_unit,version")
    .order("type", { ascending: true });

  if (error) {
    console.error("[Supabase] fetchEmissionFactors failed", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
      status,
      statusText,
    });

    throw new Error(
      `Failed to fetch emission_factors from Supabase: ${error.message}${
        error.hint ? ` Hint: ${error.hint}` : ""
      }`,
    );
  }

  const rows = (data ?? []) as EmissionFactorRow[];

  if (rows.length === 0) {
    console.warn("[Supabase] fetchEmissionFactors returned 0 rows", {
      status,
      statusText,
      table: "emission_factors",
      note: "If rows exist in Supabase, check NEXT_PUBLIC_SUPABASE_URL and anon select RLS policy.",
    });
  }

  return rows.map(mapEmissionFactorRow);
}

export async function replaceActivities(activities: Activity[]): Promise<number> {
  const supabase = getSupabaseClient();
  const rows: ActivityInsertRow[] = activities.map((activity) => ({
    date: activity.date,
    type: activity.type,
    description: activity.description,
    amount: activity.amount,
    unit: activity.unit,
  }));

  const { error: deleteError } = await supabase.from("activities").delete().not("id", "is", null);

  if (deleteError) {
    throw new Error(`Failed to delete existing activities: ${deleteError.message}`);
  }

  const { error: insertError } = await supabase.from("activities").insert(rows);

  if (insertError) {
    throw new Error(`Failed to insert activities: ${insertError.message}`);
  }

  return rows.length;
}
