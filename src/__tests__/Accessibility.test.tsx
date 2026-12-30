import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import RootLayout from "../RootLayout";
import Home from "../pages/Home";
import About from "../pages/About";
import Recipes from "../pages/Recipes";
import data from "../../public/data.json";

const views = [
  { route: "/", heading: "Healthy meals, zero fuss" },
  {
    route: "/about",
    heading: "Help more people cook nourishing meals, more often.",
  },
  { route: "/recipes", heading: "Explore our simple, healthy recipes" },
  {
    route: "/recipes?recipe=mediterranean-chickpea-salad",
    heading: "Mediterranean Chickpea Salad",
  },
];

afterEach(() => vi.unstubAllGlobals());

describe("Semantic WCAG accessibility checks", () => {
  it.each(views)(
    "checks the rendered $route view",
    async ({ route, heading }) => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({ ok: true, json: async () => data })),
      );
      const { container } = render(
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route element={<RootLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="recipes" element={<Recipes />} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
      await screen.findByRole("heading", { level: 1, name: heading });
      if (route === "/recipes")
        await screen.findByRole("button", {
          name: /View Recipe: Mediterranean Chickpea Salad/i,
        });

      // jsdom cannot evaluate visual contrast and target geometry; the real-browser
      // suite includes those rules with the production styles applied.
      const { violations } = await axe.run(container, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        },
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target),
        })),
      ).toEqual([]);
    },
  );
});
