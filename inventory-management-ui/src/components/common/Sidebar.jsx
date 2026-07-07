// Import NavLink for active sidebar highlighting.
import { NavLink } from "react-router-dom";

// Import the ADMIN role helper.
import { isAdmin } from "../../utils/authUtil";

// Define the normal InventoryFlow navigation items.
const MAIN_MENU_ITEMS = [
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
  // Check whether the current user has the ADMIN role.
  const adminUser = isAdmin();

  // Create the active or normal sidebar-link class.
  const getLinkClass = ({ isActive }) =>
    `sidebar-link ${isActive ? "active" : ""}`;

  return (
    <aside
      className={`app-sidebar ${
        isOpen ? "app-sidebar-open" : ""
      }`}
    >
      {/* Display InventoryFlow branding and the mobile close button. */}
      <div className="sidebar-brand-row">
        <div className="sidebar-brand">
          <i className="bi bi-box-seam-fill me-2"></i>
          InventoryFlow
        </div>

        <button
          type="button"
          className="sidebar-close-button"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      {/* Display normal InventoryFlow navigation links. */}
      <nav className="sidebar-nav">
        {MAIN_MENU_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={getLinkClass}
            onClick={onClose}
          >
            <i
              className={`bi ${item.icon} me-2`}
            ></i>

            <span>{item.label}</span>
          </NavLink>
        ))}

        {/* Display the user-management section only for ADMIN users. */}
        {adminUser && (
          <>
            <div className="sidebar-section-label">
              User Management
            </div>

            <NavLink
              to="/register"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-person-plus-fill me-2"></i>

              <span>Register User</span>

              <span className="sidebar-admin-badge">
                ADMIN
              </span>
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;