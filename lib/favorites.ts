import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

// Favorited recipes are UI-owned state. We store them under sparkrun's cache
// dir (like lib/state.ts, which reads from ~/.cache/sparkrun) so they persist
// across restarts — the Docker setup bind-mounts ~/.cache/sparkrun — and are
// shared server-side across browsers. Namespaced under ui/ to avoid colliding
// with sparkrun's own cache files. Keyed by a recipe's qualified name
// (e.g. "@registry/recipe").
const FAV_DIR = join(homedir(), ".cache", "sparkrun", "ui");
const FAV_PATH = join(FAV_DIR, "recipe-favorites.json");

/** Coerce arbitrary on-disk JSON into a clean, de-duplicated, sorted list. */
export function normalizeFavorites(data: unknown): string[] {
  const arr =
    data && typeof data === "object" ? (data as { favorites?: unknown }).favorites : undefined;
  if (!Array.isArray(arr)) return [];
  const seen = new Set<string>();
  for (const v of arr) {
    if (typeof v === "string" && v.trim() !== "") seen.add(v);
  }
  return Array.from(seen).sort();
}

export async function readFavorites(): Promise<string[]> {
  try {
    return normalizeFavorites(JSON.parse(await readFile(FAV_PATH, "utf8")));
  } catch {
    // Missing or unreadable file — no favorites yet.
    return [];
  }
}

async function writeFavorites(names: string[]): Promise<string[]> {
  const favorites = normalizeFavorites({ favorites: names });
  await mkdir(FAV_DIR, { recursive: true });
  await writeFile(FAV_PATH, JSON.stringify({ favorites }, null, 2), "utf8");
  return favorites;
}

/** Add or remove a recipe from favorites; returns the updated list. */
export async function setFavorite(name: string, favorite: boolean): Promise<string[]> {
  const current = new Set(await readFavorites());
  if (favorite) current.add(name);
  else current.delete(name);
  return writeFavorites(Array.from(current));
}
