import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom does not implement layout or scrolling.
window.scrollTo = vi.fn();
