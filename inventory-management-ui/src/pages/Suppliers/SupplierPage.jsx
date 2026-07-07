import { useEffect, useState } from "react";
import supplierService from "../../services/supplierService";
import { isAdmin } from "../../utils/authUtil";

function SupplierPage() {
  const canManageSuppliers = isAdmin();

  const [suppliers, setSuppliers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingSupplierId, setDeletingSupplierId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  // Stage 1: Load suppliers
  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await supplierService.getAllSuppliers();

      setSuppliers(response.data || []);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load suppliers.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  // Stage 2: Search suppliers
  const filteredSuppliers = suppliers.filter((supplier) => {
    const keyword = searchKeyword.toLowerCase().trim();

    if (keyword === "") {
      return true;
    }

    const id = String(supplier.id ?? "");
    const name = supplier.name?.toLowerCase() || "";
    const email = supplier.email?.toLowerCase() || "";
    const phone = supplier.phone?.toLowerCase() || "";
    const address = supplier.address?.toLowerCase() || "";

    return (
      id.includes(keyword) ||
      name.includes(keyword) ||
      email.includes(keyword) ||
      phone.includes(keyword) ||
      address.includes(keyword)
    );
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;

    setEditFormData({
      ...editFormData,
      [name]: value,
    });
  };

  const resetAddForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
    });

    setFormError("");
  };

  const resetEditForm = () => {
    setEditFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
    });

    setEditingSupplierId(null);
    setFormError("");
  };

  const handleCancelAdd = () => {
    resetAddForm();
    setShowAddForm(false);
  };

  const validateSupplierData = (supplierData) => {
    if (supplierData.name.trim() === "") {
      return "Supplier name is required.";
    }

    if (supplierData.email.trim() === "") {
      return "Supplier email is required.";
    }

    if (supplierData.phone.trim() === "") {
      return "Supplier phone is required.";
    }

    if (supplierData.address.trim() === "") {
      return "Supplier address is required.";
    }

    return "";
  };

  // Stage 3: Create supplier
  const handleCreateSupplier = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateSupplierData(formData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setSaving(true);

      const supplierData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      await supplierService.createSupplier(supplierData);

      setSuccessMessage("Supplier created successfully.");
      resetAddForm();
      setShowAddForm(false);
      await loadSuppliers();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to create supplier.";

      setFormError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (supplier) => {
    setShowAddForm(false);
    setSuccessMessage("");
    setFormError("");

    setEditingSupplierId(supplier.id);

    setEditFormData({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });
  };

  // Stage 4: Update supplier
  const handleUpdateSupplier = async (supplierId) => {
    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateSupplierData(editFormData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setUpdating(true);

      const supplierData = {
        name: editFormData.name.trim(),
        email: editFormData.email.trim(),
        phone: editFormData.phone.trim(),
        address: editFormData.address.trim(),
      };

      await supplierService.updateSupplier(supplierId, supplierData);

      setSuccessMessage("Supplier updated successfully.");
      resetEditForm();
      await loadSuppliers();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to update supplier.";

      setFormError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  // Stage 5: Delete supplier
  const handleDeleteSupplier = async (supplier) => {
    setFormError("");
    setSuccessMessage("");

    const confirmed = window.confirm(
      `Are you sure you want to delete supplier "${supplier.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingSupplierId(supplier.id);

      await supplierService.deleteSupplier(supplier.id);

      setSuccessMessage("Supplier deleted successfully.");
      await loadSuppliers();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Unable to delete supplier. This supplier may be used by products.";

      setFormError(errorMessage);
    } finally {
      setDeletingSupplierId(null);
    }
  };

  const renderAddForm = () => {
    return (
      <div className="card border-0 shadow-sm mb-4 supplier-form-card">
        <div className="card-body">
          <div className="supplier-section-header mb-3">
            <div>
              <h5 className="mb-1">Add New Supplier</h5>
              <p className="text-muted mb-0">
                Create supplier details for product sourcing.
              </p>
            </div>
          </div>

          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleCreateSupplier}>
            <div className="supplier-form-grid">
              <div>
                <label className="form-label">Supplier Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Example: Samsung Distributor"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Example: samsung@biz.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">Phone</label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  placeholder="Example: 9876543210"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">Address</label>
                <input
                  type="text"
                  name="address"
                  className="form-control"
                  placeholder="Example: Chennai"
                  value={formData.address}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="supplier-form-actions">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleCancelAdd}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Supplier"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderEditFields = () => {
    return (
      <div className="supplier-edit-grid">
        <div>
          <label className="form-label">Supplier Name</label>
          <input
            type="text"
            name="name"
            className="form-control form-control-sm"
            value={editFormData.name}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>

        <div>
          <label className="form-label">Email</label>
          <input
            type="email"
            name="email"
            className="form-control form-control-sm"
            value={editFormData.email}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>

        <div>
          <label className="form-label">Phone</label>
          <input
            type="text"
            name="phone"
            className="form-control form-control-sm"
            value={editFormData.phone}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>

        <div>
          <label className="form-label">Address</label>
          <input
            type="text"
            name="address"
            className="form-control form-control-sm"
            value={editFormData.address}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>
      </div>
    );
  };

  const renderSupplierActions = (supplier, isEditing, isDeleting) => {
    if (!canManageSuppliers) {
      return null;
    }

    if (isEditing) {
      return (
        <div className="supplier-action-area">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => handleUpdateSupplier(supplier.id)}
            disabled={updating}
          >
            {updating ? "Saving..." : "Save"}
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={resetEditForm}
            disabled={updating}
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <div className="supplier-action-area">
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => handleStartEdit(supplier)}
          disabled={isDeleting}
        >
          <i className="bi bi-pencil me-1"></i>
          Edit
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={() => handleDeleteSupplier(supplier)}
          disabled={isDeleting}
        >
          <i className="bi bi-trash me-1"></i>
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    );
  };

  const renderEmptyState = () => {
    return (
      <div className="text-center py-5">
        <div className="fs-1 text-muted">
          <i className="bi bi-truck"></i>
        </div>

        <h6 className="mt-3">
          {suppliers.length === 0
            ? "No suppliers found"
            : "No matching suppliers found"}
        </h6>

        <p className="text-muted mb-0">
          {suppliers.length === 0
            ? "Create your first supplier to manage product sourcing."
            : "Try searching with another supplier name, email, phone, or address."}
        </p>
      </div>
    );
  };

 const renderDesktopTable = () => {
  return (
    <div className="supplier-desktop-table">
      <div className="table-responsive">
        <table className="table align-middle supplier-table">
          <thead>
            <tr>
              <th className="supplier-id-col">ID</th>
              <th className="supplier-name-col">Name</th>
              <th className="supplier-email-col">Email</th>
              <th className="supplier-phone-col">Phone</th>
              <th className="supplier-address-col">Address</th>

              {canManageSuppliers && (
                <th className="supplier-actions-col">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {filteredSuppliers.map((supplier) => {
              const isEditing = editingSupplierId === supplier.id;
              const isDeleting = deletingSupplierId === supplier.id;

              if (isEditing) {
                return (
                  <tr key={supplier.id} className="supplier-edit-row">
                    <td colSpan={canManageSuppliers ? 6 : 5}>
                      <div className="supplier-desktop-edit-panel">
                        <div className="supplier-desktop-edit-header">
                          <div>
                            <h6 className="mb-1">Edit Supplier</h6>
                            <p className="text-muted mb-0">
                              Updating details for{" "}
                              <strong>{supplier.name}</strong>
                            </p>
                          </div>

                          <div className="supplier-action-area">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => handleUpdateSupplier(supplier.id)}
                              disabled={updating}
                            >
                              {updating ? "Saving..." : "Save"}
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={resetEditForm}
                              disabled={updating}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>

                        {renderEditFields()}
                      </div>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={supplier.id}>
                  <td>{supplier.id}</td>

                  <td>
                    <strong>{supplier.name}</strong>
                  </td>

                  <td>
                    <span className="text-muted">
                      {supplier.email || "No email"}
                    </span>
                  </td>

                  <td>{supplier.phone || "No phone"}</td>

                  <td>
                    <span className="text-muted">
                      {supplier.address || "No address"}
                    </span>
                  </td>

                  {canManageSuppliers && (
                    <td>
                      {renderSupplierActions(supplier, isEditing, isDeleting)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

  const renderMobileCards = () => {
    return (
      <div className="supplier-mobile-list">
        {filteredSuppliers.map((supplier) => {
          const isEditing = editingSupplierId === supplier.id;
          const isDeleting = deletingSupplierId === supplier.id;

          return (
            <div className="supplier-mobile-card" key={supplier.id}>
              {!isEditing ? (
                <>
                  <div className="supplier-mobile-card-header">
                    <div>
                      <h6 className="mb-1">{supplier.name}</h6>
                      <span className="badge text-bg-light border">
                        ID: {supplier.id}
                      </span>
                    </div>

                    <i className="bi bi-truck text-primary"></i>
                  </div>

                  <div className="supplier-mobile-meta-grid">
                    <div>
                      <span>Email</span>
                      <strong>{supplier.email || "No email"}</strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>{supplier.phone || "No phone"}</strong>
                    </div>

                    <div>
                      <span>Address</span>
                      <strong>{supplier.address || "No address"}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="supplier-mobile-edit-area">
                  <h6 className="mb-3">Edit Supplier</h6>
                  {renderEditFields()}
                </div>
              )}

              {canManageSuppliers && (
                <div className="supplier-mobile-actions">
                  {renderSupplierActions(supplier, isEditing, isDeleting)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="mb-0 text-muted">Loading suppliers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        <div className="d-flex justify-content-between align-items-center gap-3">
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={loadSuppliers}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="supplier-page">
      {!canManageSuppliers && (
        <div className="alert alert-info" role="alert">
          You are logged in as STAFF. You can view suppliers, but only ADMIN can
          add, edit, or delete suppliers.
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="alert">
          {successMessage}
        </div>
      )}

      {formError && !showAddForm && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      {/* Stage 6: Supplier page header */}
      <div className="supplier-page-toolbar mb-3">
        <div>
          <h5 className="mb-1">Supplier Records</h5>
          <p className="text-muted mb-0">
            Manage supplier contact details for product sourcing.
          </p>
        </div>

        {canManageSuppliers && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowAddForm(true);
              resetEditForm();
              setSuccessMessage("");
              setFormError("");
            }}
            disabled={showAddForm}
          >
            <i className="bi bi-plus-circle me-1"></i>
            Add Supplier
          </button>
        )}
      </div>

      {canManageSuppliers && showAddForm && renderAddForm()}

      {/* Stage 7: Supplier search */}
      <div className="card border-0 shadow-sm mb-3 supplier-search-card">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-8">
              <label className="form-label">Search Supplier</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by supplier name, email, phone, address, or ID"
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
              />
            </div>

            <div className="col-md-4">
              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                onClick={() => setSearchKeyword("")}
                disabled={searchKeyword.trim() === ""}
              >
                Clear Search
              </button>
            </div>
          </div>

          <div className="small text-muted mt-2">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </div>
        </div>
      </div>

      {/* Stage 8: Desktop table and mobile cards */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {filteredSuppliers.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              {renderDesktopTable()}
              {renderMobileCards()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default SupplierPage;