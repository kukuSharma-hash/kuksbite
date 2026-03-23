import Layout from "@/components/Layout";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/context/CartContext";
import AdminPage from "@/pages/AdminPage";
import HomePage from "@/pages/HomePage";
import OrderHistoryPage from "@/pages/OrderHistoryPage";
import OrderTrackingPage from "@/pages/OrderTrackingPage";
import RestaurantPage from "@/pages/RestaurantPage";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <CartProvider>
      <Outlet />
      <Toaster richColors position="top-right" />
    </CartProvider>
  ),
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/",
  component: HomePage,
});

const restaurantRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/restaurant/$id",
  component: RestaurantPage,
});

const trackRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/track/$orderId",
  component: OrderTrackingPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/orders",
  component: OrderHistoryPage,
});

const adminRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/admin",
  component: AdminPage,
});

const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    indexRoute,
    restaurantRoute,
    trackRoute,
    ordersRoute,
    adminRoute,
  ]),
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
