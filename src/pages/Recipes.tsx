import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import RecipeCard from "../components/RecipeCard";
import RecipeDetail from "../components/RecipeDetail";
import RecipeFilters from "../components/RecipeFilters";
import type { Recipe } from "../types";
import { assetUrl } from "../utils/assets";
import { filterRecipes, initialFilters } from "../utils/recipes";

type RecipeData =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; recipes: Recipe[] };

export default function Recipes() {
  const [data, setData] = useState<RecipeData>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState(initialFilters);
  const [params, setParams] = useSearchParams();
  const recipeSlug = params.get("recipe");
  const recipes = data.status === "ready" ? data.recipes : [];
  const selected = recipes.find((recipe) => recipe.slug === recipeSlug);
  const results = filterRecipes(recipes, filters);
  const previousRecipe = useRef<Recipe | undefined>(undefined);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const lastListRecipe = useRef<number | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRecipes() {
      try {
        const response = await fetch(assetUrl("data.json"), {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Unable to load recipes");
        const recipes: Recipe[] = await response.json();
        if (!Array.isArray(recipes)) throw new Error("Invalid recipe data");
        if (!controller.signal.aborted) setData({ status: "ready", recipes });
      } catch {
        if (!controller.signal.aborted) setData({ status: "error" });
      }
    }
    void loadRecipes();
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    document.title = `${selected?.title ?? "Recipes"} | Healthy Recipe Finder`;
    if (selected && previousRecipe.current?.id !== selected.id) {
      window.scrollTo(0, 0);
      document.getElementById("recipe-heading")?.focus();
    } else if (!selected && previousRecipe.current) {
      const target =
        lastListRecipe.current === undefined
          ? null
          : document.getElementById(`view-recipe-${lastListRecipe.current}`);
      (target ?? listHeading.current)?.focus();
    }
    previousRecipe.current = selected;
  }, [selected]);

  function selectRecipe(recipe: Recipe) {
    if (!selected) lastListRecipe.current = recipe.id;
    setParams({ recipe: recipe.slug });
  }

  function returnToResults() {
    setParams({});
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="grid grid-cols-1 max-w-360 justify-center justify-items-center gap-16 sm:px-12 px-4 py-12 mx-auto"
    >
      {selected ? (
        <RecipeDetail
          key={selected.id}
          recipe={selected}
          recipes={recipes}
          onSelect={selectRecipe}
          onBack={returnToResults}
        />
      ) : (
        <>
          <div className="flex flex-col items-center gap-4 max-w-190">
            <h1
              ref={listHeading}
              tabIndex={-1}
              className="sm:text-preset-2 text-preset-3 text-green-950 text-center"
            >
              Explore our simple, healthy recipes
            </h1>
            <p className="text-preset-6 text-center text-gray-700">
              Discover eight quick, whole-food dishes that fit real-life
              schedules and taste amazing. Use the search bar to find a recipe
              by name or ingredient, or simply scroll the list and let something
              delicious catch your eye.
            </p>
          </div>
          <RecipeFilters filters={filters} onChange={setFilters} />
          <div role="status" aria-atomic="true" className="sr-only">
            {data.status === "loading"
              ? "Loading recipes"
              : data.status === "ready"
                ? `${results.length} ${results.length === 1 ? "recipe" : "recipes"} found`
                : ""}
          </div>
          {data.status === "loading" && (
            <p className="text-preset-6 text-gray-700">Loading recipes…</p>
          )}
          {data.status === "error" && (
            <div className="flex flex-col gap-4 items-center">
              <p role="alert" className="text-preset-6 text-gray-700">
                Couldn't load recipes. Please try again.
              </p>
              <button
                type="button"
                className="recipe-action bg-green-950 text-white rounded-xl p-3"
                onClick={() => {
                  listHeading.current?.focus();
                  setData({ status: "loading" });
                  setAttempt((count) => count + 1);
                }}
              >
                Try again
              </button>
            </div>
          )}
          {data.status === "ready" && recipeSlug && !selected && (
            <p role="alert" className="text-preset-6 text-gray-700">
              Recipe not found.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => {
                  listHeading.current?.focus();
                  returnToResults();
                }}
              >
                Show all recipes
              </button>
            </p>
          )}
          {data.status === "ready" && results.length === 0 && (
            <div className="flex flex-col gap-4 items-center">
              <p className="text-preset-6 text-gray-700">
                No recipes match your search.
              </p>
              <button
                type="button"
                className="recipe-action bg-green-950 text-white rounded-xl p-3"
                onClick={() => {
                  setFilters(initialFilters);
                  listHeading.current?.focus();
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          {results.length > 0 && (
            <ul
              role="list"
              aria-label="Recipes"
              className="grid xs:grid-cols-2 xl:grid-cols-3 justify-center items-start grid-cols-1 gap-6"
            >
              {results.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onSelect={selectRecipe}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
