import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Home from "../pages/Home";
import About from "../pages/About";
import RootLayout from "../RootLayout";

describe("Home and about pages", () => {
  function renderApp() {
    return render(
      <MemoryRouter>
        <Routes>
          <Route element={<RootLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route
              path="recipes"
              element={
                <main id="main-content" tabIndex={-1}>
                  <h1>Recipes</h1>
                </main>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  it("has one primary heading, meaningful alternatives and working recipe links", () => {
    renderApp();
    const main = screen.getByRole("main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      within(main).getByRole("heading", { name: "Healthy meals, zero fuss" }),
    ).toBeInTheDocument();
    expect(
      within(main).getByRole("img", { name: /woman slicing vegetables/i }),
    ).toBeInTheDocument();
    expect(
      within(main).getByRole("link", { name: /start exploring/i }),
    ).toHaveAttribute("href", "/recipes");
    expect(
      within(main).getByRole("link", { name: /browse recipes/i }),
    ).toHaveAttribute("href", "/recipes");
  });

  it("provides a skip link that focuses main without changing the route", () => {
    renderApp();
    fireEvent.click(
      screen.getByRole("link", { name: /skip to main content/i }),
    );
    expect(screen.getByRole("main")).toHaveFocus();
    expect(
      screen.getByRole("heading", { name: /healthy meals/i }),
    ).toBeInTheDocument();
  });

  it("moves focus to the page landmark and updates the title on navigation", () => {
    renderApp();
    fireEvent.click(screen.getByRole("link", { name: "About" }));
    expect(screen.getByRole("main")).toHaveFocus();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", { level: 1, name: /help more people cook/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe("About | Healthy Recipe Finder");
    expect(
      screen.getByRole("heading", { level: 3, name: /cut through the noise/i }),
    ).toBeInTheDocument();
  });
});
