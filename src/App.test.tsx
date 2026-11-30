// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { THEMES, THEME_STORAGE_KEY, seedDefaultTheme } from "@lelcodes/ui";

// RTL's automatic cleanup only runs under vitest `globals: true`; unmount
// explicitly so renders don't stack across tests.
afterEach(cleanup);

const PROJECTS = [
  { name: "Hex Mirror", href: "/hex-mirror" },
  { name: "eBay Σummer", href: "/ebay-summer" },
  { name: "Treasures Dig Optimizer", href: "/treasures-app" },
  { name: "Terminal Themes", href: "/terminal-themes" },
  { name: "Tōng Shū 通书", href: "/tong-shu" },
  { name: "Cooking Crumbles", href: "/recipes" },
];

describe("App", () => {
  it("renders the nav brand", () => {
    render(<App />);
    expect(screen.getByRole("link", { name: "lelCodes" })).toBeTruthy();
  });

  it("renders the six project cards with the correct hrefs", () => {
    const { container } = render(<App />);
    const cards = [...container.querySelectorAll("a.card")];
    expect(cards).toHaveLength(6);
    for (const p of PROJECTS) {
      const card = cards.find((c) => c.textContent?.includes(p.name));
      expect(card, p.name).toBeTruthy();
      expect(card!.getAttribute("href")).toBe(p.href);
    }
  });

  it("shows the footer copyright for the current year", () => {
    const { container } = render(<App />);
    const footer = container.querySelector("footer.footer")!;
    expect(footer.textContent).toContain(`© ${new Date().getFullYear()}`);
  });

  it("links the site's own repository from the footer, named for the repo", () => {
    render(<App />);
    const repo = screen.getByRole("link", { name: "lelCodes.github.io on GitHub" });
    expect(repo.getAttribute("href")).toBe("https://github.com/lelCodes/lelCodes.github.io");
    expect(repo.getAttribute("target")).toBe("_blank");
    expect(repo.getAttribute("rel")).toBe("noreferrer noopener");
    expect(repo.closest("footer.footer")).toBeTruthy();
  });

  it("renders one theme button per catalog entry", () => {
    render(<App />);
    for (const t of THEMES) {
      expect(screen.getByRole("button", { name: t.label })).toBeTruthy();
    }
  });

  it("applies and persists the theme picked from the switcher", async () => {
    render(<App />);
    const picked = THEMES.find((t) => t.id !== "lelcodes")!;
    await userEvent.click(screen.getByRole("button", { name: picked.label }));
    expect(document.documentElement.dataset.theme).toBe(picked.id);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(picked.id);
  });

  it("seeds lelCodes as the default when storage is empty", () => {
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    seedDefaultTheme();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("lelcodes");
  });
});
