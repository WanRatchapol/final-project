import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

// Layout
import AppLayout from '../components/layout/AppLayout';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// Trip Pages
import TripsPage from '../pages/trips/TripsPage';
import TripDetailPage from '../pages/trips/TripDetailPage';
import CreateTripPage from '../pages/trips/CreateTripPage';
import EditTripPage from '../pages/trips/EditTripPage';

// Expense Pages
import ExpensesPage from '../pages/expenses/ExpensesPage';
import AddExpensePage from '../pages/expenses/AddExpensePage';

// Settlement Page
import SettlementPage from '../pages/settlement/SettlementPage';

// Function 1.1–1.5 Pages
import TravelerProfilePage from '../pages/profile/TravelerProfilePage';
import UserDirectoryPage from '../pages/directory/UserDirectoryPage';
import ThemeSettingsPage from '../pages/settings/ThemeSettingsPage';
import TripDiscussionPage from '../pages/discussion/TripDiscussionPage';
import BatchProcessorPage from '../pages/tools/BatchProcessorPage';
import DynamicFormDemoPage from '../pages/forms/DynamicFormDemoPage';

// System Page (admin only)
import SystemMonitorPage from '../pages/system/SystemMonitorPage';

// Not Found
import NotFoundPage from '../pages/NotFoundPage';

/**
 * Function 2.5: ProtectedRoute — redirect unauthenticated users
 */
const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
};

/**
 * Function 2.5: AdminRoute — redirect non-admin users
 */
const AdminRoute = () => {
  const user = useAuthStore((s) => s.user);
  if (user?.role !== 'admin') return <Navigate to="/trips" replace />;
  return <Outlet />;
};

/**
 * Function 2.5: PublicRoute — redirect already-authenticated users away from login
 */
const PublicRoute = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/trips" replace />;
  return <Outlet />;
};

/**
 * Function 2.4: Nested Route structure with <Outlet> for shared layouts
 * Function 2.2: Dynamic routes with :tripId params
 */
export const router = createBrowserRouter([
  // Public routes
  {
    element: <PublicRoute />,
    children: [
      { path: '/login',    element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  // Protected routes — wrapped in AppLayout
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,         // Shared layout (Navbar + Sidebar)
        children: [
          { index: true, element: <Navigate to="/trips" replace /> },
          { path: '/trips',             element: <TripsPage /> },
          { path: '/trips/new',         element: <CreateTripPage /> },
          {
            path: '/trips/:tripId',
            element: <TripDetailPage />,            // Outlet for nested views
            children: [
              { index: true,              element: <Navigate to="expenses" replace /> },
              { path: 'expenses',         element: <ExpensesPage /> },
              { path: 'expenses/new',     element: <AddExpensePage /> },  // Multi-step wizard
              { path: 'settlement',       element: <SettlementPage /> },
              { path: 'edit',             element: <EditTripPage /> },
            ],
          },
          // Function 1.1–1.5 Pages
          { path: '/profile',        element: <TravelerProfilePage /> },
          { path: '/directory',      element: <UserDirectoryPage /> },
          { path: '/theme-settings', element: <ThemeSettingsPage /> },
          { path: '/discussion',     element: <TripDiscussionPage /> },
          { path: '/batch-processor', element: <BatchProcessorPage /> },
          { path: '/dynamic-form',   element: <DynamicFormDemoPage /> },  // Function 6.5 demo
          // Admin only
          {
            element: <AdminRoute />,
            children: [
              { path: '/system', element: <SystemMonitorPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
