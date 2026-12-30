import { Link } from "react-router-dom";
import { assetUrl } from "../utils/assets";

export default function RecipeCallToAction() {
  return (
    <section className="flex flex-col justify-center items-center relative w-full max-w-360 ne-200 rounded-2xl min-h-100 overflow-hidden gap-6 p-4">
      <img
        src={assetUrl("assets/images/pattern-fork.svg")}
        alt=""
        className="absolute -left-17 bottom-0 z-0 lg:block hidden"
      />
      <img
        src={assetUrl("assets/images/pattern-knife.svg")}
        alt=""
        className="absolute -right-17 top-5 lg:block hidden z-0"
      />
      <h2 className="sm:text-preset-2 text-preset-3 text-green-950 text-center z-10">
        Ready to cook smarter?
      </h2>
      <p className="text-preset-6 text-gray-700 z-10 text-center">
        Hit the button, pick a recipe, and get dinner on the table—fast.
      </p>
      <Link
        to="/recipes"
        className="p-4 bg-green-950 rounded-xl text-white text-preset-5 z-10"
      >
        Browse recipes
      </Link>
    </section>
  );
}
