import { useState } from "react";

function RoleActionDemo() {
  const [role, setRole] = useState("ADMIN");

  const isAdmin = role === "ADMIN";
  const isStaff = role === "STAFF";

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body">
        <h5 className="text-center mb-3">Role-Based UI Example</h5>

        <div className="d-flex justify-content-center gap-2 mb-3">
          <button
            className={`btn ${isAdmin ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setRole("ADMIN")}
          >
            ADMIN
          </button>

          <button
            className={`btn ${isStaff ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setRole("STAFF")}
          >
            STAFF
          </button>
        </div>

        <div className="alert alert-secondary text-center">
          Current Role: <strong>{role}</strong>
        </div>

        {isAdmin && (
          <div className="alert alert-success">
            <h6 className="fw-bold">ADMIN Actions</h6>
            <button className="btn btn-primary me-2">
              <i className="bi bi-plus-circle me-2"></i>
              Add Product
            </button>

            <button className="btn btn-warning me-2">
              <i className="bi bi-pencil-square me-2"></i>
              Edit Product
            </button>

            <button className="btn btn-danger">
              <i className="bi bi-trash me-2"></i>
              Delete Product
            </button>
          </div>
        )}

        {isStaff && (
          <div className="alert alert-info mb-0">
            <h6 className="fw-bold">STAFF Access</h6>
            <p className="mb-0">
              STAFF can view products and create sales, but cannot add, edit, or
              delete products.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RoleActionDemo;