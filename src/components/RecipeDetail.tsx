import { useState } from "react";
import type { Recipe } from "../types";
import { assetUrl } from "../utils/assets";
import { moreRecipes } from "../utils/recipes";
import RecipeCard, { RecipeMetadata } from "./RecipeCard";

const gridClass =
  "grid xs:grid-cols-2 xl:grid-cols-3 justify-center items-start grid-cols-1 gap-6";

export default function RecipeDetail({
  recipe,
  recipes,
  onSelect,
  onBack,
}: {
  recipe: Recipe;
  recipes: Recipe[];
  onSelect: (recipe: Recipe) => void;
  onBack: () => void;
}) {
  const [suggestionOffset] = useState(() =>
    Math.floor(Math.random() * Math.max(1, recipes.length - 3)),
  );

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="text-preset-7 text-gray-600 w-full text-left"
      >
        <button
          className="border-0 cursor-pointer underline-offset-4 hover:underline"
          type="button"
          onClick={onBack}
        >
          Recipes
        </button>
        <span aria-hidden="true"> &nbsp;/&nbsp; </span>
        <span className="text-gray-700" aria-current="page">
          {recipe.title}
        </span>
      </nav>
      <div className="rounded-xl flex lg:items-start items-center lg:flex-row flex-col gap-8 w-full">
        <img
          src={assetUrl(recipe.image.large)}
          alt={recipe.title}
          className="lg:h-145 lg:w-145 rounded-xl max-w-130 w-full h-auto min-w-0"
        />
        <div className="flex flex-col md:w-170 max-w-full min-w-0 gap-4">
          <h1
            id="recipe-heading"
            tabIndex={-1}
            className="sm:text-preset-2 text-preset-4 text-green-950 text-left"
          >
            {recipe.title}
          </h1>
          <p className="text-preset-6 text-gray-600">{recipe.overview}</p>
          <RecipeMetadata recipe={recipe} />
          <h2 id="ingredients-heading" className="text-preset-4 text-green-950">
            Ingredients:
          </h2>
          <ul role="list" aria-labelledby="ingredients-heading">
            {recipe.ingredients.map((ingredient, index) => (
              <li
                key={index}
                className="flex gap-2 items-start text-preset-6 text-gray-600"
              >
                <img
                  className="h-5 translate-y-1 shrink-0"
                  src={assetUrl("assets/images/icon-bullet-point.svg")}
                  alt=""
                />
                {ingredient}
              </li>
            ))}
          </ul>
          <h2
            id="instructions-heading"
            className="text-preset-4 text-green-950"
          >
            Instructions:
          </h2>
          <ol role="list" aria-labelledby="instructions-heading">
            {recipe.instructions.map((instruction, index) => (
              <li
                key={index}
                className="flex gap-2 items-start text-preset-6 text-gray-600"
              >
                <img
                  className="h-5 translate-y-1 shrink-0"
                  src={assetUrl("assets/images/icon-bullet-point.svg")}
                  alt=""
                />
                <span>
                  <span className="sr-only">Step {index + 1}: </span>
                  {instruction}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <hr className="h-px w-full border-0 bg-gray-700" />
      <h2
        id="related-recipes-heading"
        className="text-preset-3 text-green-950 w-full text-left pl-12"
      >
        More recipes
      </h2>
      <ul
        role="list"
        aria-labelledby="related-recipes-heading"
        className={gridClass}
      >
        {moreRecipes(recipes, recipe, suggestionOffset).map((other) => (
          <RecipeCard
            key={other.id}
            recipe={other}
            onSelect={onSelect}
            related
          />
        ))}
      </ul>
    </>
  );
}
