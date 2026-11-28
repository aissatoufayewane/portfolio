import type { SupabaseClient } from "@supabase/supabase-js";

// Outils communs aux listes réordonnables de l'Admin (centres d'intérêt, langues, compétences, projets…).
// Ce fichier n'est PAS une Server Action : il est appelé par des actions qui ont déjà vérifié requireAdmin().
// Les identifiants peuvent être des nombres (la plupart des tables) ou des UUID (table projets).

type RowId = number | string;
type Filter = { column: string; value: RowId };
type OrderedRow = { id: RowId; ordre: number };

// Ordre à donner à un nouvel élément : à la fin de la liste
export async function nextOrder(supabase: SupabaseClient, table: string, filter?: Filter) {
  let query = supabase.from(table).select("ordre").order("ordre", { ascending: false }).limit(1);
  if (filter) query = query.eq(filter.column, filter.value);
  const { data } = await query;
  return ((data?.[0] as { ordre: number } | undefined)?.ordre ?? 0) + 1;
}

// Déplace un élément d'un cran vers le haut ou le bas, puis renumérote toute la liste (1, 2, 3…)
// pour qu'il n'y ait jamais deux éléments avec le même ordre.
export async function moveRow(
  supabase: SupabaseClient,
  table: string,
  id: RowId,
  direction: "up" | "down",
  filter?: Filter,
): Promise<boolean> {
  let query = supabase.from(table).select("id, ordre").order("ordre").order("id");
  if (filter) query = query.eq(filter.column, filter.value);
  const { data, error } = await query;
  if (error || !data) return false;

  const rows = data as OrderedRow[];
  const index = rows.findIndex((row) => row.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= rows.length) return false;

  [rows[index], rows[target]] = [rows[target], rows[index]];

  const results = await Promise.all(
    rows.map((row, position) =>
      row.ordre === position + 1
        ? Promise.resolve({ error: null })
        : supabase.from(table).update({ ordre: position + 1 }).eq("id", row.id),
    ),
  );
  return results.every((result) => !result.error);
}
