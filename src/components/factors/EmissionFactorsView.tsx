"use client";

import { useEffect, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { emissionFactors as seedEmissionFactors } from "@/data/seed";
import { fetchEmissionFactors } from "@/lib/supabase-emissions";
import type { EmissionFactor } from "@/types/emissions";

const skeletonDelayMs = 600;
const emissionFactorsCacheKey = "carbon-dashboard:emission-factors:v1";
let hasHydratedClient = false;

function readEmissionFactorsCache(): EmissionFactor[] | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const cachedValue = window.sessionStorage.getItem(emissionFactorsCacheKey);

    if (!cachedValue) {
      return null;
    }

    const parsedValue = JSON.parse(cachedValue);

    if (Array.isArray(parsedValue)) {
      return parsedValue as EmissionFactor[];
    }
  } catch {
    window.sessionStorage.removeItem(emissionFactorsCacheKey);
  }

  return null;
}

function writeEmissionFactorsCache(emissionFactors: EmissionFactor[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(emissionFactorsCacheKey, JSON.stringify(emissionFactors));
}

function readEmissionFactorsCacheForInitialRender(): EmissionFactor[] | null {
  if (!hasHydratedClient) {
    return null;
  }

  return readEmissionFactorsCache();
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />;
}

function EmissionFactorsSkeleton() {
  return (
    <Card>
      <CardHeader>
        <SkeletonBlock className="h-5 w-32" />
        <SkeletonBlock className="h-4 w-72 max-w-full" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <SkeletonBlock key={index} className="h-10 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

export function EmissionFactorsView() {
  const [initialEmissionFactorsCache] = useState<EmissionFactor[] | null>(() =>
    readEmissionFactorsCacheForInitialRender(),
  );
  const [emissionFactors, setEmissionFactors] = useState<EmissionFactor[]>(
    () => initialEmissionFactorsCache ?? [],
  );
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(() => !initialEmissionFactorsCache);

  useEffect(() => {
    hasHydratedClient = true;
    let isCurrent = true;

    async function loadEmissionFactors() {
      const loadingStartedAt = Date.now();
      const cachedEmissionFactors = readEmissionFactorsCache();

      if (cachedEmissionFactors) {
        setEmissionFactors(cachedEmissionFactors);
        setShowSkeleton(false);
      } else {
        setShowSkeleton(true);
      }

      setFallbackMessage(null);
      setEmptyMessage(null);

      try {
        const supabaseEmissionFactors = await fetchEmissionFactors();

        if (!isCurrent) {
          return;
        }

        if (supabaseEmissionFactors.length > 0) {
          setEmissionFactors(supabaseEmissionFactors);
          writeEmissionFactorsCache(supabaseEmissionFactors);
          setFallbackMessage(null);
          setEmptyMessage(null);
        } else {
          setEmissionFactors(seedEmissionFactors);
          writeEmissionFactorsCache(seedEmissionFactors);
          setEmptyMessage(
            "Supabase returned 0 emission factor rows. Showing seed factors; check table data, env project, or anon select RLS policy.",
          );
        }
      } catch (error) {
        if (!isCurrent) {
          return;
        }

        console.error("[EmissionFactorsView] Falling back to seed emission factors", error);
        setEmissionFactors(seedEmissionFactors);
        writeEmissionFactorsCache(seedEmissionFactors);
        setFallbackMessage(
          error instanceof Error
            ? `${error.message} Showing seed emission factors.`
            : "Failed to load Supabase emission factors. Showing seed factors.",
        );
      } finally {
        const elapsedTime = Date.now() - loadingStartedAt;
        const remainingTime = cachedEmissionFactors
          ? 0
          : Math.max(skeletonDelayMs - elapsedTime, 0);

        if (remainingTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, remainingTime));
        }

        if (isCurrent) {
          setShowSkeleton(false);
        }
      }
    }

    loadEmissionFactors();

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-950">Emission Factors</h1>
        <p className="mt-2 text-sm text-slate-500">
          Emission factor management for electricity, materials, and transport.
        </p>
      </div>

      {fallbackMessage && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {fallbackMessage}
        </p>
      )}
      {emptyMessage && (
        <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
          {emptyMessage}
        </p>
      )}

      {showSkeleton ? (
        <EmissionFactorsSkeleton />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Factor Library</CardTitle>
            <CardDescription>
              Emission factors loaded from Supabase when available, with seed fallback.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-y border-slate-200 bg-slate-50 text-left text-xs font-medium text-slate-500 uppercase">
                  <tr>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3 text-right">Factor</th>
                    <th className="px-6 py-3">Unit</th>
                    <th className="px-6 py-3">Version</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emissionFactors.map((factor) => (
                    <tr key={factor.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium whitespace-nowrap text-slate-950">
                        {factor.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                        {factor.description}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap text-slate-600">
                        {factor.factor.toLocaleString("ko-KR", {
                          maximumFractionDigits: 3,
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                        {factor.factorUnit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                        {factor.version}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
