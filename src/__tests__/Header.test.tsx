import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Header from "../components/Header";

function renderHeader(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
      <button>Outside action</button>
    </MemoryRouter>,
  );
}

describe("Header navigation", () => {
  it("contains a named navigation landmark and identifies the active page", () => {
    renderHeader("/about");
    const nav = screen.getByRole("navigation", { name: "Primary" });
    // jsdom does not apply the production responsive stylesheet reliably.
    expect(
      within(nav).getByRole("link", { name: "About", hidden: true }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: /healthy recipe finder.*home/i }),
    ).toHaveAttribute("href", "/");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("declares the disclosure state and restores focus when Escape closes it", () => {
    renderHeader();
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "primary-navigation");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    screen.getByRole("link", { name: "About" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes on an outside pointer interaction", () => {
    renderHeader();
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(toggle);
    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Outside action" }),
    );
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when keyboard focus leaves the header", () => {
    renderHeader();
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(toggle);
    screen.getByRole("link", { name: "About" }).focus();
    act(() => screen.getByRole("button", { name: "Outside action" }).focus());
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.getByRole("button", { name: "Outside action" }),
    ).toHaveFocus();
  });

  it("returns focus to the disclosure if the current page is selected", () => {
    renderHeader();
    const toggle = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(toggle);
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Primary" })).getByRole(
        "link",
        { name: "Home" },
      ),
    );
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});
