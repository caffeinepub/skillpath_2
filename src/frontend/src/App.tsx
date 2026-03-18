import { Toaster } from "@/components/ui/sonner";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import AdminPage from "./pages/AdminPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import HomePage from "./pages/HomePage";
import MyCoursesPage from "./pages/MyCoursesPage";

const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <Toaster />
    </div>
  ),
  notFoundComponent: () => (
    <div className="text-center py-16">
      <p className="text-muted-foreground">Page not found.</p>
      <Link to="/" className="text-primary hover:underline mt-2 inline-block">
        Go home
      </Link>
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const courseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/course/$id",
  component: CourseDetailPage,
});
const myCoursesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-courses",
  component: MyCoursesPage,
});
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  courseRoute,
  myCoursesRoute,
  adminRoute,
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
