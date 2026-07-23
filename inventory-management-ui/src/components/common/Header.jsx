import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import authService from "../../services/authService";

import {
  getUser,
  removeAuthData,
} from "../../utils/authUtil";

const PAGE_TITLES = {
  "/platform/onboarding": {
    title: "Owner Onboarding",
    subtitle:
      "Review Shop registrations and manage owner activation",
  },

  "/owner": {
    title: "Owner Workspace",
    subtitle:
      "Manage your InventoryFlow Shop and user access",
  },

  "/dashboard": {
    title: "Dashboard",
    subtitle:
      "Quick business summary for the Shop",
  },

  "/sales": {
    title: "Sales / Billing",
    subtitle:
      "Create bills, manage cart, and complete sales",
  },

  "/products": {
    title: "Products",
    subtitle:
      "Manage product details, SKU, price, category, and supplier",
  },

  "/inventory": {
    title: "Inventory",
    subtitle:
      "Track current stock, low-stock, and out-of-stock products",
  },

  "/categories": {
    title: "Categories",
    subtitle:
      "Manage product categories",
  },

  "/suppliers": {
    title: "Suppliers",
    subtitle:
      "Manage supplier and distributor details",
  },

  "/stock-movements": {
    title: "Stock Movements",
    subtitle:
      "Review stock additions and removals",
  },

  "/reports": {
    title: "Reports",
    subtitle:
      "Review inventory, stock, and sales reports",
  },

  "/invoices": {
    title: "Invoices",
    subtitle:
      "Review completed sales and invoice history",
  },

  "/access-denied": {
    title: "Access Denied",
    subtitle:
      "This page is not available for your account role",
  },
};

const formatRole = (role) => {
  if (!role) {
    return "No role";
  }

  return String(role)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase()
    );
};

const getInitials = (name, email) => {
  const normalizedName =
    String(name ?? "").trim();

  if (normalizedName) {
    const nameParts =
      normalizedName
        .split(/\s+/)
        .filter(Boolean);

    if (nameParts.length === 1) {
      return nameParts[0]
        .slice(0, 2)
        .toUpperCase();
    }

    return (
      nameParts[0][0] +
      nameParts[
        nameParts.length - 1
      ][0]
    ).toUpperCase();
  }

  const normalizedEmail =
    String(email ?? "").trim();

  if (normalizedEmail) {
    return normalizedEmail
      .slice(0, 2)
      .toUpperCase();
  }

  return "IF";
};

const getRoleClassName = (role) => {
  switch (role) {
    case "PLATFORM_ADMIN":
      return "app-role-platform";

    case "OWNER":
      return "app-role-owner";

    case "ADMIN":
      return "app-role-admin";

    case "STAFF":
      return "app-role-staff";

    default:
      return "app-role-default";
  }
};

function Header({
  onMenuClick,
  isSidebarOpen = false,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const profileMenuRef =
    useRef(null);

  const user =
    getUser() ?? {};

  const [
    profileMenuOpen,
    setProfileMenuOpen,
  ] = useState(false);

  const [
    activeLogoutAction,
    setActiveLogoutAction,
  ] = useState("");

  const currentPage =
    PAGE_TITLES[
      location.pathname
    ] ?? {
      title: "InventoryFlow",
      subtitle:
        "SMB Inventory Management System",
    };

  const initials =
    getInitials(
      user.name,
      user.email
    );

  const userDisplayName =
    user.name ||
    user.email ||
    "InventoryFlow User";

  const closeProfileMenu =
    () => {
      setProfileMenuOpen(false);
    };

  useEffect(() => {
    closeProfileMenu();
  }, [location.pathname]);

  useEffect(() => {
    if (!profileMenuOpen) {
      return undefined;
    }

    const handleDocumentClick =
      (event) => {
        if (
          profileMenuRef.current &&
          !profileMenuRef.current
            .contains(event.target)
        ) {
          closeProfileMenu();
        }
      };

    const handleEscapeKey =
      (event) => {
        if (event.key === "Escape") {
          closeProfileMenu();
        }
      };

    document.addEventListener(
      "mousedown",
      handleDocumentClick
    );

    window.addEventListener(
      "keydown",
      handleEscapeKey
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleDocumentClick
      );

      window.removeEventListener(
        "keydown",
        handleEscapeKey
      );
    };
  }, [profileMenuOpen]);

  const completeLogout = () => {
    removeAuthData();

    navigate("/login", {
      replace: true,
    });
  };

  const handleLogout = async (
    logoutAllDevices = false
  ) => {
    if (activeLogoutAction) {
      return;
    }

    const action =
      logoutAllDevices
        ? "all"
        : "current";

    try {
      setActiveLogoutAction(
        action
      );

      if (logoutAllDevices) {
        await authService.logoutAll();
      } else {
        await authService.logout();
      }
    } catch (error) {
      console.warn(
        logoutAllDevices
          ? "Logout from all devices could not complete:"
          : "Backend logout could not complete:",

        error.response?.data?.message ||
          error.message
      );
    } finally {
      closeProfileMenu();
      completeLogout();
      setActiveLogoutAction("");
    }
  };

  return (
    <header className="app-header">
      <button
        type="button"
        className="mobile-menu-button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        aria-controls="inventoryflow-sidebar"
        aria-expanded={
          isSidebarOpen
        }
      >
        <i
          className="bi bi-list"
          aria-hidden="true"
        />
      </button>

      <div className="header-page-info">
        <h5 className="mb-0">
          {currentPage.title}
        </h5>

        <small className="text-muted">
          {currentPage.subtitle}
        </small>
      </div>

      <div
        className="app-profile-menu-container"
        ref={profileMenuRef}
      >
        <button
          type="button"
          className="app-profile-trigger"
          onClick={() => {
            setProfileMenuOpen(
              (currentValue) =>
                !currentValue
            );
          }}
          aria-label="Open user profile menu"
          aria-haspopup="menu"
          aria-expanded={
            profileMenuOpen
          }
          aria-controls="app-profile-menu"
        >
          <span
            className={`app-profile-avatar ${getRoleClassName(
              user.role
            )}`}
            aria-hidden="true"
          >
            {initials}
          </span>

          <span className="app-profile-trigger-info">
            <strong>
              {userDisplayName}
            </strong>

            <small>
              {formatRole(user.role)}
            </small>
          </span>

          <i
            className={`bi ${
              profileMenuOpen
                ? "bi-chevron-up"
                : "bi-chevron-down"
            } app-profile-chevron`}
            aria-hidden="true"
          />
        </button>

        {profileMenuOpen && (
          <div
            id="app-profile-menu"
            className="app-profile-dropdown"
            role="menu"
            aria-label="User profile actions"
          >
            <div className="app-profile-dropdown-header">
              <span
                className={`app-profile-avatar app-profile-avatar-large ${getRoleClassName(
                  user.role
                )}`}
                aria-hidden="true"
              >
                {initials}
              </span>

              <div>
                <strong>
                  {userDisplayName}
                </strong>

                <span>
                  {user.email ||
                    "Email unavailable"}
                </span>

                <span
                  className={`app-profile-role-badge ${getRoleClassName(
                    user.role
                  )}`}
                >
                  {formatRole(
                    user.role
                  )}
                </span>
              </div>
            </div>

            <div className="app-profile-readonly-note">
              <i
                className="bi bi-person-badge"
                aria-hidden="true"
              />

              <p>
                Profile image and profile
                editing will be enabled after
                secure backend profile storage
                is implemented.
              </p>
            </div>

            <div className="app-profile-menu-actions">
              <button
                type="button"
                className="app-profile-menu-button"
                role="menuitem"
                onClick={() =>
                  handleLogout(false)
                }
                disabled={
                  Boolean(
                    activeLogoutAction
                  )
                }
              >
                {activeLogoutAction ===
                "current" ? (
                  <span
                    className="spinner-border spinner-border-sm"
                    aria-hidden="true"
                  />
                ) : (
                  <i
                    className="bi bi-box-arrow-right"
                    aria-hidden="true"
                  />
                )}

                <span>
                  Logout this device
                </span>
              </button>

              <button
                type="button"
                className="app-profile-menu-button app-profile-menu-button-danger"
                role="menuitem"
                onClick={() =>
                  handleLogout(true)
                }
                disabled={
                  Boolean(
                    activeLogoutAction
                  )
                }
              >
                {activeLogoutAction ===
                "all" ? (
                  <span
                    className="spinner-border spinner-border-sm"
                    aria-hidden="true"
                  />
                ) : (
                  <i
                    className="bi bi-shield-x"
                    aria-hidden="true"
                  />
                )}

                <span>
                  Logout all devices
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;