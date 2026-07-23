import {
  NavLink,
} from "react-router-dom";

import {
  hasAllowedInventoryRole,
  isOwner,
  isPlatformAdmin,
} from "../../utils/authUtil";

const INVENTORY_MENU_ITEMS = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: "bi-speedometer2",
  },
  {
    path: "/sales",
    label: "Sales / Billing",
    icon: "bi-cart-check",
  },
  {
    path: "/products",
    label: "Products",
    icon: "bi-box-seam",
  },
  {
    path: "/inventory",
    label: "Inventory",
    icon: "bi-building",
  },
  {
    path: "/categories",
    label: "Categories",
    icon: "bi-folder",
  },
  {
    path: "/suppliers",
    label: "Suppliers",
    icon: "bi-truck",
  },
  {
    path: "/stock-movements",
    label: "Stock Movements",
    icon: "bi-arrow-left-right",
  },
  {
    path: "/reports",
    label: "Reports",
    icon: "bi-bar-chart",
  },
  {
    path: "/invoices",
    label: "Invoices",
    icon: "bi-receipt",
  },
];

function Sidebar({
  isOpen = false,
  onClose = () => {},
}) {
  const ownerUser =
    isOwner();

  const platformAdminUser =
    isPlatformAdmin();

  const inventoryUser =
    hasAllowedInventoryRole();

  const getLinkClass = ({
    isActive,
  }) => {
    return `sidebar-link ${
      isActive ? "active" : ""
    }`;
  };

  return (
    <aside
      id="inventoryflow-sidebar"
      className={`app-sidebar ${
        isOpen
          ? "app-sidebar-open"
          : ""
      }`}
      aria-label="InventoryFlow navigation"
    >
      <div className="sidebar-brand-row">
        <div className="sidebar-brand">
          <i
            className="bi bi-box-seam-fill me-2"
            aria-hidden="true"
          />

          <span>
            InventoryFlow
          </span>
        </div>

        <button
          type="button"
          className="sidebar-close-button"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <i
            className="bi bi-x-lg"
            aria-hidden="true"
          />
        </button>
      </div>

      <nav className="sidebar-nav">
        {platformAdminUser && (
          <>
            <div className="sidebar-section-label">
              Platform Management
            </div>

            <NavLink
              to="/platform/onboarding"
              className={getLinkClass}
              onClick={onClose}
            >
              <i
                className="bi bi-buildings-fill me-2"
                aria-hidden="true"
              />

              <span>
                Owner Onboarding
              </span>

              <span className="sidebar-admin-badge">
                PLATFORM
              </span>
            </NavLink>
          </>
        )}

        {ownerUser && (
          <>
            <div className="sidebar-section-label">
              Shop Management
            </div>

            <NavLink
              to="/owner"
              className={getLinkClass}
              onClick={onClose}
            >
              <i
                className="bi bi-shop-window me-2"
                aria-hidden="true"
              />

              <span>
                Owner Workspace
              </span>

              <span className="sidebar-admin-badge">
                OWNER
              </span>
            </NavLink>
          </>
        )}

        {inventoryUser && (
          <>
            <div className="sidebar-section-label">
              Inventory Operations
            </div>

            {INVENTORY_MENU_ITEMS.map(
              (item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={
                    getLinkClass
                  }
                  onClick={onClose}
                >
                  <i
                    className={`bi ${item.icon} me-2`}
                    aria-hidden="true"
                  />

                  <span>
                    {item.label}
                  </span>
                </NavLink>
              )
            )}
          </>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;