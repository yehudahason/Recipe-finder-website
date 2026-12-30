import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Footer from "../components/Footer";

describe("Footer", () => {
  it("keeps the attribution and identifies unavailable social profiles without fake links", () => {
    render(<Footer />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Yehuda Hason.*opens in a new tab/ }),
    ).toHaveAttribute(
      "href",
      "https://www.frontendmentor.io/profile/yehudahason",
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    for (const platform of ["Instagram", "TikTok", "Bluesky"]) {
      expect(
        screen.getByRole("img", { name: `${platform} (profile unavailable)` }),
      ).toBeInTheDocument();
    }
  });
});
