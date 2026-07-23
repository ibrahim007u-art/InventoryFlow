import { useEffect, useState } from "react";
import SummaryCard from "./SummaryCard";

function DashboardLoadDemo() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sampleDashboardData = {
      totalProducts: 25,
      totalCategories: 8,
      totalSuppliers: 5,
      totalInventories: 25,
    };

    setDashboardData(sampleDashboardData);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="alert alert-warning mt-4 mb-0 text-center">
        Loading dashboard data...
      </div>
    );
  }

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body">
        <h5 className="text-center mb-3">useEffect Dashboard Load Example</h5>

        <div className="row">
          <SummaryCard
            title="Total Products"
            value={dashboardData.totalProducts}
            icon="bi-box-seam"
            color="primary"
          />

          <SummaryCard
            title="Total Categories"
            value={dashboardData.totalCategories}
            icon="bi-folder"
            color="success"
          />

          <SummaryCard
            title="Total Suppliers"
            value={dashboardData.totalSuppliers}
            icon="bi-truck"
            color="warning"
          />

          <SummaryCard
            title="Total Inventories"
            value={dashboardData.totalInventories}
            icon="bi-building"
            color="danger"
          />
        </div>

        <p className="text-muted text-center mb-0">
          This sample dashboard data was loaded when the component opened using
          useEffect.
        </p>
      </div>
    </div>
  );
}

export default DashboardLoadDemo;