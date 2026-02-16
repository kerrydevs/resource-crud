import { query } from "../config/database.js";
import type {
  Resource,
  ResourceInput,
  ListResourcesFilters,
} from "../types/resource.js";

const TABLE = "resources";

export const SORT_BY_VALUES = ["name", "created_at", "updated_at"] as const;

function rowToResource(row: Record<string, unknown>): Resource {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) ?? null,
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    created_at: new Date(row.created_at as string),
    updated_at: new Date(row.updated_at as string),
  };
}

export async function createResource(input: ResourceInput): Promise<Resource> {
  const result = await query<Record<string, unknown>>(
    `INSERT INTO ${TABLE} (name, description, metadata)
     VALUES ($1, $2, $3::jsonb)
     RETURNING *`,
    [
      input.name,
      input.description ?? null,
      JSON.stringify(input.metadata ?? {}),
    ]
  );

  if (!result.rows[0]) {
    throw new Error("Insert failed");
  }

  return rowToResource(result.rows[0]);
}

export async function listResources(filters: ListResourcesFilters): Promise<{
  items: Resource[];
  total: number;
}> {
  const limit = Math.min(Math.max(Number(filters.limit) || 20, 1), 100);
  const offset = Math.max(Number(filters.offset) || 0, 0);
  const search = typeof filters.search === "string" ? filters.search.trim() : "";
  const sortBy =
    filters.sortBy != null && SORT_BY_VALUES.includes(filters.sortBy)
      ? filters.sortBy
      : "created_at";
  const sortOrder = filters.sortOrder === "asc" ? "ASC" : "DESC";

  const searchCondition = search
    ? "WHERE name ILIKE $1 OR description ILIKE $1"
    : "";
  const countParams = search ? [`%${search}%`] : [];
  const countSql = search
    ? `SELECT COUNT(*)::int AS total FROM ${TABLE} ${searchCondition}`
    : `SELECT COUNT(*)::int AS total FROM ${TABLE}`;

  const countResult = await query<{ total: number }>(countSql, countParams);
  const total = countResult.rows[0]?.total ?? 0;

  const listParams = search
    ? [`%${search}%`, limit, offset]
    : [limit, offset];
  const limitOffsetPlaceholders = search ? "LIMIT $2 OFFSET $3" : "LIMIT $1 OFFSET $2";
  const listSql = `
    SELECT * FROM ${TABLE}
    ${searchCondition}
    ORDER BY ${sortBy} ${sortOrder}
    ${limitOffsetPlaceholders}
  `;
  const listResult = await query<Record<string, unknown>>(listSql, listParams);
  const items = listResult.rows.map(rowToResource);

  return { items, total };
}

export async function getResourceById(id: string): Promise<Resource | null> {
  const result = await query<Record<string, unknown>>(
    `SELECT * FROM ${TABLE} WHERE id = $1`,
    [id]
  );

  if (!result.rows[0]) {
    return null;
  }
  
  return rowToResource(result.rows[0]);
}

export async function updateResource(
  id: string,
  input: Partial<ResourceInput>
): Promise<Resource | null> {
  const updates: string[] = ["updated_at = NOW()"];
  const values: unknown[] = [id];
  let paramIndex = 2;

  if (input.name !== undefined) {
    updates.push(`name = $${paramIndex++}`);
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push(`description = $${paramIndex++}`);
    values.push(input.description);
  }
  if (input.metadata !== undefined) {
    updates.push(`metadata = $${paramIndex++}::jsonb`);
    values.push(JSON.stringify(input.metadata));
  }

  // If no updates, return the existing resource
  if (updates.length <= 1) {
    return getResourceById(id);
  }

  const result = await query<Record<string, unknown>>(
    `UPDATE ${TABLE} SET ${updates.join(", ")} WHERE id = $1 RETURNING *`,
    values
  );
  if (!result.rows[0]) {
    return null;
  }
  return rowToResource(result.rows[0]);
}

export async function deleteResource(id: string): Promise<boolean> {
  const result = await query(`DELETE FROM ${TABLE} WHERE id = $1`, [id]);
  return result.rowCount != null && result.rowCount > 0;
}
