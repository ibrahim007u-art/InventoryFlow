// Import React Router route components.
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

// Import normal authentication protection.
import ProtectedRoute from "./ProtectedRoute";

// Import ADMIN-only route protection.
import AdminRoute from "./AdminRoute";

// Import the shared protected application layout.
import MainLayout from "../layouts/MainLayout";

// Import public authentication pages.
import LoginPage from "../pages/Auth/LoginPage";
import ForgotPasswordPage from "../pages/Auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/Auth/ResetPasswordPage";

// Import ADMIN registration and access-denied pages.
import RegisterPage from "../pages/Auth/RegisterPage";
import AccessDeniedPage from "../pages/Auth/AccessDeniedPage";

// Import existing InventoryFlow business pages.
import DashboardPage from "../pages/Dashboard/DashboardPage";
import SalesPage from "../pages/Sales/SalesPage";
import ProductPage from "../pages/Products/ProductPage";
import InventoryPage from "../pages/Inventory/InventoryPage";
import CategoryPage from "../pages/Categories/CategoryPage";
import SupplierPage from "../pages/Suppliers/SupplierPage";
import StockMovementPage from "../pages/StockMovements/StockMovementPage";
import ReportPage from "../pages/Reports/ReportPage";
import InvoicePage from "../pages/Invoices/InvoicePage";

function AppRoutes() {
  return (
    <Routes>
      {/* Redirect the root URL through the protected dashboard flow. */}
      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      {/* Public login route. */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      {/* Public forgot-password route. */}
      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      {/* Public reset-password route with email token. */}
      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      {/* Protect every business route with authentication. */}
      <Route element={<ProtectedRoute />}>
        {/* Display protected pages inside the shared layout. */}
        <Route element={<MainLayout />}>
          {/* Normal ADMIN and STAFF routes. */}
          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/sales"
            element={<SalesPage />}
          />

          <Route
            path="/products"
            element={<ProductPage />}
          />

          <Route
            path="/inventory"
            element={<InventoryPage />}
          />

          <Route
            path="/categories"
            element={<CategoryPage />}
          />

          <Route
            path="/suppliers"
            element={<SupplierPage />}
          />

          <Route
            path="/stock-movements"
            element={<StockMovementPage />}
          />

          <Route
            path="/reports"
            element={<ReportPage />}
          />

          <Route
            path="/invoices"
            element={<InvoicePage />}
          />

          {/* Display access denied inside the application layout. */}
          <Route
            path="/access-denied"
            element={<AccessDeniedPage />}
          />

          {/* Protect user registration with the ADMIN role. */}
          <Route element={<AdminRoute />}>
            <Route
              path="/register"
              element={<RegisterPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Redirect unknown URLs through the dashboard authentication flow. */}
      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />
    </Routes>
  );
}

export default AppRoutes;