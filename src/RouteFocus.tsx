import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const titles: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/recipes": "Recipes",
};

export default function RouteFocus() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    // Recipe details manage their own title and focus within the recipes page.
    if (pathname !== "/recipes") {
      document.title = `${titles[pathname] ?? "Page not found"} | Healthy Recipe Finder`;
    }
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      window.scrollTo(0, 0);
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
  }, [pathname]);

  return null;
}
