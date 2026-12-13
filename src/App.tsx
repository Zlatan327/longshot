import { lazy, Suspense } from "react";
import { SiteShell } from "./components/SiteShell";

const Home = lazy(() => import("./pages/Home"));
const CheckPage = lazy(() => import("./pages/CheckPage"));
const Method = lazy(() => import("./pages/Method"));
const NotBuilt = lazy(() => import("./pages/NotBuilt"));

function currentRoute() {
  const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/check") return "check";
  if (normalized === "/method") return "method";
  if (normalized === "/review") return "review";
  if (normalized === "/replay") return "replay";
  return "home";
}

export default function App() {
  const route = currentRoute();
  const content = route === "check"
    ? <CheckPage />
    : route === "method"
      ? <Method />
      : route === "replay"
        ? <NotBuilt name="Replay" />
        : route === "review"
          ? <NotBuilt name="Review" />
          : <Home />;

  return <SiteShell active={route}><Suspense fallback={<main id="main-content" className="route-loading" role="status">Opening page…</main>}>{content}</Suspense></SiteShell>;
}
