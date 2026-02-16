import { query } from "../config/database.js";
import type { User, UserRow } from "../types/user.js";

const TABLE = "users";

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    `SELECT id, email, password_hash, created_at, updated_at FROM ${TABLE} WHERE email = $1`,
    [email]
  );
  if (!result.rows[0]) return null;
  return result.rows[0];
}

export async function createUser(email: string, passwordHash: string): Promise<User> {
  const result = await query<Pick<UserRow, "id" | "email" | "created_at" | "updated_at">>(
    `INSERT INTO ${TABLE} (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at, updated_at`,
    [email, passwordHash]
  );

  if (!result.rows[0]) {
    throw new Error("Insert failed");
  }

  return result.rows[0];
}
