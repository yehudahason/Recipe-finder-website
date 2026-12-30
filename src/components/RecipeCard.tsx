import type { Recipe } from "../types";
import { assetUrl } from "../utils/assets";

export function RecipeMetadata({ recipe }: { recipe: Recipe }) {
  const facts = [
    { icon: "servings", text: `Serving : ${recipe.servings}` },
    {
      icon: "prep-time",
      text: `Prep: ${recipe.prepMinutes} ${recipe.prepMinutes === 1 ? "min" : "mins"}`,
    },
    {
      icon: "cook-time",
      text: `Cook : ${recipe.cookMinutes} ${recipe.cookMinutes === 1 ? "min" : "mins"}`,
    },
  ];

  return (
    <div className="flex flex-wrap justify-start items-center gap-4">
      {facts.map(({ icon, text }) => (
        <span
          key={icon}
          className="flex gap-2 text-preset-9 text-green-950 justify-center items-center"
        >
          <img src={assetUrl(`assets/images/icon-${icon}.svg`)} alt="" />
          {text}
        </span>
      ))}
    </div>
  );
}

export default function RecipeCard({
  recipe,
  onSelect,
  related = false,
}: {
  recipe: Recipe;
  onSelect: (recipe: Recipe) => void;
  related?: boolean;
}) {
  const Heading = related ? "h3" : "h2";
  const shortTitle =
    recipe.title.length > 33 ? `${recipe.title.slice(0, 33)}...` : recipe.title;

  return (
    <li className="md:max-w-94 min-w-0 p-4 bg-white border border-gray-300 rounded-xl flex justify-center items-start flex-col gap-3">
      <img
        src={assetUrl(recipe.image.small)}
        alt=""
        className="md:h-90 md:w-90 max-w-full rounded-xl w-full h-auto"
      />
      <Heading className="text-preset-5 text-green-950 text-left">
        <span aria-hidden="true">{shortTitle}</span>
        <span className="sr-only">{recipe.title}</span>
      </Heading>
      <p className={related ? "text-preset-6 text-gray-600" : undefined}>
        {recipe.overview}
      </p>
      <RecipeMetadata recipe={recipe} />
      <button
        id={`view-recipe-${recipe.id}`}
        type="button"
        className="recipe-action text-preset-8 text-white w-full rounded-3xl bg-green-950 text-center py-3 cursor-pointer"
        onClick={() => onSelect(recipe)}
      >
        View Recipe<span className="sr-only">: {recipe.title}</span>
      </button>
    </li>
  );
}
