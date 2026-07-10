import { describe, expect, it } from "vitest";
import { normalizeFavorites } from "./favorites";

describe("normalizeFavorites", () => {
  it("returns names from a well-formed payload, de-duplicated and sorted", () => {
    expect(normalizeFavorites({ favorites: ["@b/two", "@a/one", "@b/two"] })).toEqual([
      "@a/one",
      "@b/two",
    ]);
  });

  it("ignores non-string and blank entries", () => {
    expect(normalizeFavorites({ favorites: ["@a/one", 42, "", "  ", null] })).toEqual(["@a/one"]);
  });

  it("returns [] for malformed or missing data", () => {
    expect(normalizeFavorites(null)).toEqual([]);
    expect(normalizeFavorites({})).toEqual([]);
    expect(normalizeFavorites({ favorites: "nope" })).toEqual([]);
    expect(normalizeFavorites("garbage")).toEqual([]);
  });
});
