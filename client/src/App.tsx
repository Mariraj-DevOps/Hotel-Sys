import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/Auth";
import Home from "@/pages/Home";
import MyBookings from "@/pages/MyBookings";
import Book from "@/pages/Book";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminRooms from "@/pages/admin/AdminRooms";
import AdminBookings from "@/pages/admin/AdminBookings";
import AdminRoomTypes from "@/pages/admin/AdminRoomTypes";
import AdminCreateBooking from "@/pages/admin/AdminCreateBooking";
import AdminUsers from "@/pages/admin/AdminUsers";

function ProtectedRoute({ component: Component, adminOnly = false }: { component: React.ComponentType, adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (adminOnly && user.role !== "ADMIN") {
    return <Redirect to="/" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/auth" component={AuthPage} />

      {/* User Routes */}
      <Route path="/my-bookings">
        <ProtectedRoute component={MyBookings} />
      </Route>

      <Route path="/book" component={Book} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute component={AdminDashboard} adminOnly />
      </Route>

      <Route path="/admin/rooms">
        <ProtectedRoute component={AdminRooms} adminOnly />
      </Route>

      <Route path="/admin/bookings">
        <ProtectedRoute component={AdminBookings} adminOnly />
      </Route>

      <Route path="/admin/room-types">
        <ProtectedRoute component={AdminRoomTypes} adminOnly />
      </Route>

      <Route path="/admin/book">
        <ProtectedRoute component={AdminCreateBooking} adminOnly />
      </Route>

      <Route path="/admin/users">
        <ProtectedRoute component={AdminUsers} adminOnly />
      </Route>

      {/* Add more admin routes here like /admin/rooms, /admin/bookings */}

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
