import { useEffect, useState } from "react";
import categoryService from "../../services/categoryService";
import { isAdmin } from "../../utils/authUtil";

function CategoryPage() {
  const canManageCategories = isAdmin();

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await categoryService.getAllCategories();

      setCategories(response.data || []);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load categories.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter((category) => {
    const keyword = searchKeyword.toLowerCase().trim();

    if (keyword === "") {
      return true;
    }

    const id = String(category.id ?? "");
    const name = category.name?.toLowerCase() || "";
    const description = category.description?.toLowerCase() || "";

    return (
      id.includes(keyword) ||
      name.includes(keyword) ||
      description.includes(keyword)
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
      description: "",
    });

    setFormError("");
  };

  const resetEditForm = () => {
    setEditFormData({
      name: "",
      description: "",
    });

    setEditingCategoryId(null);
    setFormError("");
  };

  const handleCancelAdd = () => {
    resetAddForm();
    setShowAddForm(false);
  };

  const validateCategoryData = (categoryData) => {
    if (categoryData.name.trim() === "") {
      return "Category name is required.";
    }

    return "";
  };

  const handleCreateCategory = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateCategoryData(formData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setSaving(true);

      const categoryData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
      };

      await categoryService.createCategory(categoryData);

      setSuccessMessage("Category created successfully.");
      resetAddForm();
      setShowAddForm(false);
      await loadCategories();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to create category.";

      setFormError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (category) => {
    setShowAddForm(false);
    setSuccessMessage("");
    setFormError("");

    setEditingCategoryId(category.id);

    setEditFormData({
      name: category.name || "",
      description: category.description || "",
    });
  };

  const handleUpdateCategory = async (categoryId) => {
    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateCategoryData(editFormData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setUpdating(true);

      const categoryData = {
        name: editFormData.name.trim(),
        description: editFormData.description.trim(),
      };

      await categoryService.updateCategory(categoryId, categoryData);

      setSuccessMessage("Category updated successfully.");
      resetEditForm();
      await loadCategories();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to update category.";

      setFormError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    setFormError("");
    setSuccessMessage("");

    const confirmed = window.confirm(
      `Are you sure you want to delete category "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingCategoryId(category.id);

      await categoryService.deleteCategory(category.id);

      setSuccessMessage("Category deleted successfully.");
      await loadCategories();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Unable to delete category. This category may be used by products.";

      setFormError(errorMessage);
    } finally {
      setDeletingCategoryId(null);
    }
  };

  const renderEditFields = () => {
    return (
      <div className="category-edit-grid">
        <div>
          <label className="form-label">Category Name</label>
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
          <label className="form-label">Description</label>
          <input
            type="text"
            name="description"
            className="form-control form-control-sm"
            value={editFormData.description}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>
      </div>
    );
  };

  const renderCategoryActions = (category, isEditing, isDeleting) => {
    if (!canManageCategories) {
      return null;
    }

    if (isEditing) {
      return (
        <div className="category-action-area">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => handleUpdateCategory(category.id)}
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
      <div className="category-action-area">
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => handleStartEdit(category)}
          disabled={isDeleting}
        >
          <i className="bi bi-pencil me-1"></i>
          Edit
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={() => handleDeleteCategory(category)}
          disabled={isDeleting}
        >
          <i className="bi bi-trash me-1"></i>
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    );
  };

  const renderAddForm = () => {
    return (
      <div className="card border-0 shadow-sm mb-4 category-form-card">
        <div className="card-body">
          <div className="category-section-header mb-3">
            <div>
              <h5 className="mb-1">Add New Category</h5>
              <p className="text-muted mb-0">
                Create product categories for better inventory organization.
              </p>
            </div>
          </div>

          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleCreateCategory}>
            <div className="category-form-grid">
              <div>
                <label className="form-label">Category Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Example: Mobile"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">Description</label>
                <input
                  type="text"
                  name="description"
                  className="form-control"
                  placeholder="Example: Mobile phones and accessories"
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="category-form-actions">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleCancelAdd}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderEmptyState = () => {
    return (
      <div className="text-center py-5">
        <div className="fs-1 text-muted">
          <i className="bi bi-folder"></i>
        </div>

        <h6 className="mt-3">
          {categories.length === 0
            ? "No categories found"
            : "No matching categories found"}
        </h6>

        <p className="text-muted mb-0">
          {categories.length === 0
            ? "Create your first category to organize products."
            : "Try searching with another category name or description."}
        </p>
      </div>
    );
  };

  const renderDesktopTable = () => {
    return (
      <div className="category-desktop-table">
        <div className="table-responsive">
          <table className="table align-middle category-table">
            <thead>
              <tr>
                <th className="category-name-col">Category Name</th>
                <th className="category-description-col">Description</th>

                {canManageCategories && (
                  <th className="category-actions-col">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((category) => {
                const isEditing = editingCategoryId === category.id;
                const isDeleting = deletingCategoryId === category.id;

                if (isEditing) {
                  return (
                    <tr key={category.id} className="category-edit-row">
                      <td colSpan={canManageCategories ? 3 : 2}>
                        <div className="category-desktop-edit-panel">
                          <div className="category-desktop-edit-header">
                            <div>
                              <h6 className="mb-1">Edit Category</h6>
                              <p className="text-muted mb-0">
                                Updating details for{" "}
                                <strong>{category.name}</strong>
                              </p>
                            </div>

                            {renderCategoryActions(category, isEditing, isDeleting)}
                          </div>

                          {renderEditFields()}
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={category.id}>
                    <td>
                      <strong>{category.name}</strong>
                    </td>

                    <td>
                      <span className="text-muted">
                        {category.description || "No description"}
                      </span>
                    </td>

                    {canManageCategories && (
                      <td>
                        {renderCategoryActions(category, isEditing, isDeleting)}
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
      <div className="category-mobile-list">
        {filteredCategories.map((category) => {
          const isEditing = editingCategoryId === category.id;
          const isDeleting = deletingCategoryId === category.id;

          return (
            <div className="category-mobile-card" key={category.id}>
              {!isEditing ? (
                <>
                  <div className="category-mobile-card-header">
                    <div>
                      <h6 className="mb-1">{category.name}</h6>
                      <span className="badge text-bg-light border">
                        ID: {category.id}
                      </span>
                    </div>

                    <i className="bi bi-folder text-primary"></i>
                  </div>

                  <div className="category-mobile-meta-grid">
                    <div>
                      <span>Description</span>
                      <strong>{category.description || "No description"}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="category-mobile-edit-area">
                  <h6 className="mb-3">Edit Category</h6>
                  {renderEditFields()}
                </div>
              )}

              {canManageCategories && (
                <div className="category-mobile-actions">
                  {renderCategoryActions(category, isEditing, isDeleting)}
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
          <p className="mb-0 text-muted">Loading categories...</p>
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
            onClick={loadCategories}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      {!canManageCategories && (
        <div className="alert alert-info" role="alert">
          You are logged in as STAFF. You can view categories, but only ADMIN can
          add, edit, or delete categories.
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

      <div className="category-page-toolbar mb-3">
        <div>
          <h5 className="mb-1">Category Records</h5>
          <p className="text-muted mb-0">Manage product categories.</p>
        </div>

        {canManageCategories && (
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
            Add Category
          </button>
        )}
      </div>

      {canManageCategories && showAddForm && renderAddForm()}

      <div className="card border-0 shadow-sm mb-3 category-search-card">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-8">
              <label className="form-label">Search Category</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by category name, description, or ID"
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
            Showing {filteredCategories.length} of {categories.length} categories
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {filteredCategories.length === 0 ? (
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

export default CategoryPage;