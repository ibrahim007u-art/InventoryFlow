import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/common/Header";
import Sidebar from "../components/common/Sidebar";
import ScrollAssist from "../components/common/ScrollAssist";

function MainLayout() {
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const openMobileSidebar = () => {
    setMobileSidebarOpen(true);
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  useEffect(() => {
    closeMobileSidebar();
  }, [location.pathname]);

  useEffect(() => {
    if (mobileSidebarOpen) {
      document.body.classList.add("mobile-sidebar-open");
    } else {
      document.body.classList.remove("mobile-sidebar-open");
    }

    return () => {
      document.body.classList.remove("mobile-sidebar-open");
    };
  }, [mobileSidebarOpen]);

  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        closeMobileSidebar();
      }
    };

    window.addEventListener("keydown", handleEscapeKey);

    return () => {
      window.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  return (
    <div className="app-layout">
      <Sidebar isOpen={mobileSidebarOpen} onClose={closeMobileSidebar} />

      {mobileSidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={closeMobileSidebar}
        ></button>
      )}

      <div className="app-main">
        <Header onMenuClick={openMobileSidebar} />

        <main className="app-content">
          <Outlet />
        </main>
      </div>

      {/* Stage 1: Global scroll assist for all protected pages */}
      <ScrollAssist />
    </div>
  );
}

export default MainLayout;