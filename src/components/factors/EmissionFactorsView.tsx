"use client";

import { useEffect, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { emissionFactors as seedEmissionFactors } from "@/data/seed";
import { fetchEmissionFactors } from "@/lib/supabase-emissions";
import type { EmissionFactor } from "@/types/emissions";

export function EmissionFactorsView() {
  const [emissionFactors, setEmissionFactors] = useState<EmissionFactor[]>(seedEmissionFactors);
  const [isLoading, setIsLoading] = useState(true);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadEmissionFactors() {
      setIsLoading(true);
      setFallbackMessage(null);
      setEmptyMessage(null);

      try {
        const supabaseEmissionFactors = await fetchEmissionFactors();

        if (!isCurrent) {
          return;
        }

        if (supabaseEmissionFactors.length > 0) {
          setEmissionFactors(supabaseEmissionFactors);
          setFallbackMessage(null);
          setEmptyMessage(null);
        } else {
          setEmissionFactors(seedEmissionFactors);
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
        setFallbackMessage(
          error instanceof Error
            ? `${error.message} Showing seed emission factors.`
            : "Failed to load Supabase emission factors. Showing seed factors.",
        );
      } finally {
        if (isCurrent) {
          setIsLoading(false);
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

      {isLoading && (
        <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
          Loading emission factors...
        </p>
      )}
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
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">{factor.version}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
