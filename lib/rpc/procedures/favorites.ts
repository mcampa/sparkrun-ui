import { os } from "@orpc/server";
import { z } from "zod";
import { readFavorites, setFavorite } from "@/lib/favorites";

export const list = os.output(z.array(z.string())).handler(async () => {
  return readFavorites();
});

export const toggle = os
  .input(z.object({ name: z.string().min(1), favorite: z.boolean() }))
  .output(z.array(z.string()))
  .handler(async ({ input }) => {
    return setFavorite(input.name, input.favorite);
  });
