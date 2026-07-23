import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";

import MainLayout from "../layouts/MainLayout";

import LoginPage from "../pages/Auth/LoginPage";
import ForgotPasswordPage from "../pages/Auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/Auth/ResetPasswordPage";
import AccessDeniedPage from "../pages/Auth/AccessDeniedPage";

import LandingPage from "../pages/Public/LandingPage";

import DashboardPage from "../pages/Dashboard/DashboardPage";
import SalesPage from "../pages/Sales/SalesPage";
import ProductPage from "../pages/Products/ProductPage";
import InventoryPage from "../pages/Inventory/InventoryPage";
import CategoryPage from "../pages/Categories/CategoryPage";
import SupplierPage from "../pages/Suppliers/SupplierPage";
import StockMovementPage from "../pages/StockMovements/StockMovementPage";
import ReportPage from "../pages/Reports/ReportPage";
import InvoicePage from "../pages/Invoices/InvoicePage";

import PlatformOnboardingPage from "../pages/Platform/PlatformOnboardingPage";
import OwnerHomePage from "../pages/Owner/OwnerHomePage";

import RegisterShopPage from "../pages/OwnerOnboarding/RegisterShopPage";
import OwnerInvitationPage from "../pages/OwnerOnboarding/OwnerInvitationPage";
import TeamInvitationPage from "../pages/TeamInvitation/TeamInvitationPage";

import {
  INVENTORY_ACCESS_ROLES,
  INVENTORYFLOW_ROLES,
} from "../utils/authUtil";

function AppRoutes() {
  return (
    <Routes>
      {/* Public landing page */}
      <Route
        path="/"
        element={<LandingPage />}
      />

      {/* Public authentication pages */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      {/* Public OWNER onboarding pages */}
      <Route
        path="/register-shop"
        element={<RegisterShopPage />}
      />

      <Route
        path="/owner-invitation"
        element={<OwnerInvitationPage />}
      />

      {/* Public ADMIN/STAFF invitation page */}
      <Route
        path="/team-invitation"
        element={<TeamInvitationPage />}
      />

      {/* PLATFORM_ADMIN protected workspace */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              INVENTORYFLOW_ROLES.PLATFORM_ADMIN,
            ]}
          />
        }
      >
        <Route element={<MainLayout />}>
          <Route
            path="/platform/onboarding"
            element={<PlatformOnboardingPage />}
          />
        </Route>
      </Route>

      {/* OWNER protected workspace */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={[
              INVENTORYFLOW_ROLES.OWNER,
            ]}
          />
        }
      >
        <Route element={<MainLayout />}>
          <Route
            path="/owner"
            element={<OwnerHomePage />}
          />
        </Route>
      </Route>

      {/* ADMIN and STAFF inventory workspace */}
      <Route
        element={
          <ProtectedRoute
            allowedRoles={
              INVENTORY_ACCESS_ROLES
            }
          />
        }
      >
        <Route element={<MainLayout />}>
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

          <Route
            path="/access-denied"
            element={<AccessDeniedPage />}
          />
        </Route>
      </Route>

      {/* Unknown routes */}
      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  );
}

export default AppRoutes;