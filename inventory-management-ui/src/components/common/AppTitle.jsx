import ProjectStatus from "./ProjectStatus";
import SummaryCard from "../dashboard/SummaryCard";
import DashboardLoadDemo from "../dashboard/DashboardLoadDemo";
import QuantityCounter from "../sales/QuantityCounter";
import ProductActionDemo from "../product/ProductActionDemo";
import ProductListDemo from "../product/ProductListDemo";
import RoleActionDemo from "./RoleActionDemo";
import CategoryFormDemo from "./CategoryFormDemo";

function AppTitle() {
  
  const appName = "InventoryFlow";
  const projectName = "SMB Inventory Management System V1";
  const statusMessage = "useEffect Learning Started Successfully";

  return (
    <div className="text-center">
      <div className="mb-3">
        <i className="bi bi-box-seam-fill text-primary fs-1"></i>
      </div>

      <h1 className="text-primary fw-bold mb-2">{appName}</h1>

      <h5 className="text-dark mb-3">{projectName}</h5>

      <p className="fs-4 text-success mb-4">{statusMessage}</p>

      <div className="row">
        <SummaryCard
          title="Total Products"
          value="25"
          icon="bi-box-seam"
          color="primary"
        />

        <SummaryCard
          title="Total Categories"
          value="8"
          icon="bi-folder"
          color="success"
        />
      </div>

      <QuantityCounter />

      <ProductActionDemo />

      <RoleActionDemo />

      <ProductListDemo />

      <CategoryFormDemo />

      <DashboardLoadDemo />

      <div className="alert alert-info mt-4">
        useEffect runs code after a component loads. Later we will use it to
        load backend API data.
      </div>

      <ProjectStatus />
    </div>
  );
}

export default AppTitle;