import { lazy, Suspense } from "react";
import { SiteShell } from "./components/SiteShell";

const Home = lazy(() => import("./pages/Home"));
const CheckPage = lazy(() => import("./pages/CheckPage"));
const Method = lazy(() => import("./pages/Method"));
const Review = lazy(() => import("./pages/Review"));
const ReplayPage = lazy(() => import("./pages/Replay"));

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
      ? <ReplayPage />
        : route === "review"
          ? <Review />
          : <Home />;

  return <SiteShell active={route}><Suspense fallback={<main id="main-content" className="route-loading" role="status">Opening page…</main>}>{content}</Suspense></SiteShell>;
}
