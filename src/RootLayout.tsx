import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import RouteFocus from "./RouteFocus";

export default function RootLayout() {
  const { pathname, search } = useLocation();

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to main content
      </a>
      <RouteFocus />
      <Header key={pathname + search} />
      <Outlet />
      <Footer />
    </>
  );
}
