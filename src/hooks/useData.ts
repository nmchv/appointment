import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/supabase";

type RowOf<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export function useData<T extends keyof Database["public"]["Tables"]>(
  table: T,
  options: {
    filters?: [string, string, unknown][];
    order?: { column: string; ascending?: boolean };
    limit?: number;
  } = {}
) {
  const [data, setData] = useState<RowOf<T>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase.from(table).select("*");

      if (options.filters) {
        for (const [col, op, val] of options.filters) {
          query = query.filter(col, op, val);
        }
      }
      if (options.order) {
        query = query.order(options.order.column, {
          ascending: options.order.ascending ?? true,
        });
      }
      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error }: { data: unknown[] | null; error: any } =
        await query;
      if (error) throw error;
      setData((data ?? []) as RowOf<T>[]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [table, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

export function useSetting(key: string) {
  const [value, setValue] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("appointment_settings")
      .select("value")
      .eq("key", key)
      .single()
      .then(({ data, error }) => {
        setValue(error ? null : data?.value ?? null);
        setLoading(false);
      });
  }, [key]);

  return { value, loading };
}
