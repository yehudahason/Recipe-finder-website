import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { assetUrl } from "../utils/assets";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/recipes", label: "Recipes" },
];

const browseClass =
  "items-center justify-center bg-green-950 text-white rounded-xl text-preset-5";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname, search } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function closeMenu(restoreFocus = false) {
    setIsMenuOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        const focusWasInMenu = navRef.current?.contains(document.activeElement);
        setIsMenuOpen(false);
        if (focusWasInMenu) buttonRef.current?.focus();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMenuOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    let wasDesktop = window.innerWidth >= 768;
    function handleResize() {
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop === wasDesktop) return;
      wasDesktop = isDesktop;
      if (isDesktop) {
        setIsMenuOpen(false);
        if (document.activeElement === buttonRef.current) {
          navRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
        }
      } else if (navRef.current?.contains(document.activeElement)) {
        // The desktop navigation is about to become hidden on mobile.
        setIsMenuOpen(false);
        buttonRef.current?.focus();
      }
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  function handleNavigation(to: string) {
    // A link to the current view will not trigger route-focus management.
    closeMenu(isMenuOpen && pathname === to && !search);
  }

  return (
    <header
      ref={headerRef}
      className="relative max-w-360 header flex flex-row justify-between mx-auto items-center px-5 py-4 border-b border-green-950 xl:px-20 gap-2"
      onBlur={(event) => {
        if (
          isMenuOpen &&
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          closeMenu();
        }
      }}
    >
      <Link
        to="/"
        className="logo min-w-0"
        onClick={() => handleNavigation("/")}
      >
        <img
          src={assetUrl("assets/images/logo.svg")}
          alt="Healthy Recipe Finder — Home"
          className="h-9 max-w-full object-contain"
        />
      </Link>
      <button
        ref={buttonRef}
        type="button"
        className="menu-toggle text-[#163A34] bg-gray-200 rounded md:hidden p-2 shrink-0"
        aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={isMenuOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 18 16"
          className="h-5"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            d="M17 16H1a1 1 0 1 1 0-2h16a1 1 0 1 1 0 2ZM17 2H1a1 1 0 1 1 0-2h16a1 1 0 1 1 0 2ZM17 9H1a1 1 0 1 1 0-2h16a1 1 0 1 1 0 2Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <nav
        id="primary-navigation"
        aria-label="Primary"
        ref={navRef}
        className={`absolute md:static left-0 top-[102%] z-20 w-full pl-5 md:pl-0 md:w-fit md:transition-none transition-transform duration-300 ease-in-out ${
          isMenuOpen
            ? "opacity-100 translate-y-0 visible"
            : "opacity-0 -translate-y-4 invisible md:opacity-100 md:translate-y-0 md:visible"
        }`}
      >
        <ul
          className="nav-list flex flex-col items-start p-3 md:flex-row text-green-950 text-preset-7 md:gap-10 gap-4 bg-white md:bg-transparent w-[90%] md:max-w-fit"
          role="list"
        >
          {navigation.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                onClick={() => handleNavigation(to)}
                className={({ isActive }) =>
                  `border-b-4 py-2 transition ${isActive ? "border-b-orange-400" : "border-transparent hover:border-b-orange-400"}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
          <li className="md:hidden w-full">
            <Link
              to="/recipes"
              className={`flex p-2 w-full ${browseClass}`}
              onClick={() => handleNavigation("/recipes")}
            >
              Browse Recipes
            </Link>
          </li>
        </ul>
      </nav>
      <Link
        to="/recipes"
        className={`hidden md:flex py-3 px-4 ${browseClass}`}
        onClick={() => handleNavigation("/recipes")}
      >
        Browse Recipes
      </Link>
    </header>
  );
}
