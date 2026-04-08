import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { getProfile } from "./lib/storage";
import CalendarPage from "./pages/CalendarPage";
import CartPage from "./pages/CartPage";
import ChatbotPage from "./pages/ChatbotPage";
import DashboardPage from "./pages/DashboardPage";
import InsightsPage from "./pages/InsightsPage";
import LearnPage from "./pages/LearnPage";
import LogPage from "./pages/LogPage";
import NormalPage from "./pages/NormalPage";
import OnboardingPage from "./pages/OnboardingPage";
import SelfCarePage from "./pages/SelfCarePage";
import SettingsPage from "./pages/SettingsPage";
import StorePage from "./pages/StorePage";
import SummaryPage from "./pages/SummaryPage";
import SupportPage from "./pages/SupportPage";

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    const profile = getProfile();
    if (profile) {
      throw redirect({ to: "/dashboard" });
    }
    throw redirect({ to: "/onboarding" });
  },
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/onboarding",
  component: OnboardingPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/calendar",
  component: CalendarPage,
});

const logRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/log",
  component: LogPage,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/learn",
  component: LearnPage,
});

const storeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/store",
  component: StorePage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cart",
  component: CartPage,
});

const selfcareRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/selfcare",
  component: SelfCarePage,
});

const chatbotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/chatbot",
  component: ChatbotPage,
});

const supportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/support",
  component: SupportPage,
});

const normalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/normal",
  component: NormalPage,
});

const summaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/summary",
  component: SummaryPage,
});

const insightsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/insights",
  component: InsightsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});

// /games redirects to /learn (games & rewards combined)
const gamesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/games",
  beforeLoad: () => {
    throw redirect({ to: "/learn" });
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  onboardingRoute,
  dashboardRoute,
  calendarRoute,
  logRoute,
  learnRoute,
  storeRoute,
  cartRoute,
  selfcareRoute,
  chatbotRoute,
  supportRoute,
  normalRoute,
  summaryRoute,
  settingsRoute,
  insightsRoute,
  gamesRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
