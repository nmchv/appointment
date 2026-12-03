import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/supabase";

type TableName = keyof Database["public"]["Tables"];

export async function dbSelect<T extends TableName>(
  table: T,
  opts?: {
    select?: string;
    filters?: [string, string, unknown][];
    order?: { column: string; ascending?: boolean };
    limit?: number;
  }
) {
  let query = supabase.from(table).select(opts?.select ?? "*");

  if (opts?.filters) {
    for (const [column, operator, value] of opts.filters) {
      query = query.filter(column, operator, value);
    }
  }

  if (opts?.order) {
    query = query.order(opts.order.column, {
      ascending: opts.order.ascending ?? true,
    });
  }

  if (opts?.limit) {
    query = query.limit(opts.limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as Database["public"]["Tables"][T]["Row"][];
}

export async function dbInsert<T extends TableName>(
  table: T,
  payload: Database["public"]["Tables"][T]["Insert"]
) {
  const { data, error } = await supabase.from(table).insert(payload).select();
  if (error) throw error;
  return data?.[0] as Database["public"]["Tables"][T]["Row"];
}

export async function dbUpdate<T extends TableName>(
  table: T,
  id: string,
  payload: Database["public"]["Tables"][T]["Update"]
) {
  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq("id", id)
    .select();
  if (error) throw error;
  return data?.[0] as Database["public"]["Tables"][T]["Row"];
}

export async function dbDelete<T extends TableName>(table: T, id: string) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function dbUpsertSettings(key: string, value: unknown) {
  const { error } = await supabase
    .from("appointment_settings")
    .upsert({ key, value }, { onConflict: "key" });
  if (error) throw error;
}

export async function getSetting(key: string) {
  const { data, error } = await supabase
    .from("appointment_settings")
    .select("value")
    .eq("key", key)
    .single();
  if (error) return null;
  return data?.value ?? null;
}
