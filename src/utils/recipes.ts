import type { Recipe } from "../types";

export type RecipeFilters = {
  search: string;
  prep: string;
  cook: string;
};

export const initialFilters: RecipeFilters = { search: "", prep: "", cook: "" };

function withinTime(minutes: number, maximum: string): boolean {
  return maximum === "" || maximum === "any" || minutes <= Number(maximum);
}

export function filterRecipes(
  recipes: Recipe[],
  filters: RecipeFilters,
): Recipe[] {
  const search = filters.search.trim().toLowerCase();
  return recipes.filter(
    (recipe) =>
      withinTime(recipe.prepMinutes, filters.prep) &&
      withinTime(recipe.cookMinutes, filters.cook) &&
      (recipe.title.toLowerCase().includes(search) ||
        recipe.ingredients.some((ingredient) =>
          ingredient.toLowerCase().includes(search),
        )),
  );
}

/** Select up to three different recipes from a stable, caller-chosen offset. */
export function moreRecipes(
  recipes: Recipe[],
  selected: Recipe,
  offset = 0,
): Recipe[] {
  const others = recipes.filter((recipe) => recipe.id !== selected.id);
  const start = Math.max(0, Math.min(offset, others.length - 3));
  return others.slice(start, start + 3);
}
