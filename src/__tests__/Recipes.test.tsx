import {
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Recipes from "../pages/Recipes";
import type { Recipe } from "../types";
import data from "../../public/data.json";
import { filterRecipes, initialFilters, moreRecipes } from "../utils/recipes";

const recipes: Recipe[] = data;
const fetchMock = vi.fn();

function renderRecipes(url = "/recipes") {
  function HistoryControls() {
    const navigate = useNavigate();
    return (
      <>
        <button onClick={() => navigate(-1)}>Browser back</button>
        <button onClick={() => navigate(1)}>Browser forward</button>
      </>
    );
  }
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Recipes />
      <HistoryControls />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => ({
    ok: true,
    json: async () => recipes,
  }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe("Recipe filtering", () => {
  it("matches the name or ingredient case-insensitively and trims whitespace", () => {
    expect(
      filterRecipes(recipes, {
        ...initialFilters,
        search: "  CHICKPEAS ",
      }).some((recipe) => recipe.id === 1),
    ).toBe(true);
    expect(
      filterRecipes(recipes, { ...initialFilters, search: "  SALMON " }).map(
        (recipe) => recipe.id,
      ),
    ).toEqual([3]);
  });

  it("combines inclusive cooking and preparation time filters, including zero", () => {
    const matches = filterRecipes(recipes, {
      search: "",
      prep: "5",
      cook: "0",
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(
      matches.every(
        (recipe) => recipe.prepMinutes <= 5 && recipe.cookMinutes === 0,
      ),
    ).toBe(true);
    expect(
      filterRecipes(recipes, { search: "", prep: "any", cook: "" }),
    ).toEqual(recipes);
  });

  it("returns three stable suggestions excluding the current recipe", () => {
    const suggestions = moreRecipes(recipes, recipes[7]);
    expect(suggestions).toHaveLength(3);
    expect(suggestions).not.toContain(recipes[7]);
    expect(new Set(suggestions)).toHaveProperty("size", 3);
  });
});

describe("Recipes page", () => {
  it("exposes labelled filters, unique card controls and result announcements", async () => {
    renderRecipes();
    expect(screen.getByRole("status")).toHaveTextContent("Loading recipes");
    await screen.findByRole("button", {
      name: /view recipe: mediterranean chickpea salad/i,
    });
    expect(screen.getByRole("status")).toHaveTextContent("8 recipes found");
    expect(
      screen.getByRole("combobox", { name: "Max Prep Time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Max Cook Time" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("searchbox", { name: "Search by name or ingredient" }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Recipes" })).getAllByRole(
        "button",
      ),
    ).toHaveLength(8);
  });

  it("filters both time controls and announces zero matches without losing input focus", async () => {
    renderRecipes();
    await screen.findByRole("button", {
      name: /view recipe: mediterranean chickpea salad/i,
    });
    const prep = screen.getByRole("combobox", { name: "Max Prep Time" });
    const cook = screen.getByRole("combobox", { name: "Max Cook Time" });
    const search = screen.getByRole("searchbox");
    fireEvent.change(prep, { target: { value: "5" } });
    fireEvent.change(cook, { target: { value: "0" } });
    expect(screen.getByRole("status")).toHaveTextContent(
      `${filterRecipes(recipes, { search: "", prep: "5", cook: "0" }).length} `,
    );
    search.focus();
    fireEvent.change(search, { target: { value: "nonexistent recipe" } });
    expect(search).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("0 recipes found");
    expect(screen.getByText(/no recipes match/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(prep).toHaveValue("");
    expect(cook).toHaveValue("");
    expect(search).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("8 recipes found");
  });

  it("focuses a selected recipe heading, labels ingredients and steps, and restores filtered results", async () => {
    renderRecipes();
    const opener = await screen.findByRole("button", {
      name: /view recipe: mediterranean chickpea salad/i,
    });
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Mediterranean" },
    });
    fireEvent.click(opener);
    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Mediterranean Chickpea Salad",
    });
    expect(heading).toHaveFocus();
    expect(document.title).toBe(
      "Mediterranean Chickpea Salad | Healthy Recipe Finder",
    );
    expect(
      screen.getByRole("list", { name: /ingredients/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: /instructions/i }).tagName).toBe(
      "OL",
    );
    expect(
      within(screen.getByRole("list", { name: "More recipes" })).getAllByRole(
        "button",
      ),
    ).toHaveLength(3);
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole(
        "button",
        { name: "Recipes" },
      ),
    );
    expect(screen.getByRole("searchbox")).toHaveValue("Mediterranean");
    expect(
      screen.getByRole("button", {
        name: /view recipe: mediterranean chickpea salad/i,
      }),
    ).toHaveFocus();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("supports browser history and direct links to recipe details", async () => {
    renderRecipes();
    fireEvent.click(
      await screen.findByRole("button", {
        name: /view recipe: mediterranean chickpea salad/i,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Browser back" }));
    expect(
      screen.getByRole("button", {
        name: /view recipe: mediterranean chickpea salad/i,
      }),
    ).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Browser forward" }));
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Mediterranean Chickpea Salad",
      }),
    ).toHaveFocus();
  });

  it("loads recipe details directly by slug", async () => {
    renderRecipes("/recipes?recipe=mediterranean-chickpea-salad");
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Mediterranean Chickpea Salad",
      }),
    ).toHaveFocus();
  });

  it("reports HTTP errors and retries with a labelled action", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    renderRecipes();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't load recipes",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("8 recipes found"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("handles a missing recipe without breaking the listing", async () => {
    renderRecipes("/recipes?recipe=missing");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Recipe not found",
    );
    fireEvent.click(screen.getByRole("button", { name: "Show all recipes" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
