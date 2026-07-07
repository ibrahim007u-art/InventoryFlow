import { useEffect, useMemo, useState } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import supplierService from "../../services/supplierService";
import { isAdmin } from "../../utils/authUtil";

function ProductPage() {
  const canManageProducts = isAdmin();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sku: "",
    price: "",
    minimumStock: "",
    quantity: "",
    categoryId: "",
    supplierId: "",
  });

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    sku: "",
    price: "",
    minimumStock: "",
    categoryId: "",
    supplierId: "",
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return "₹0.00";
    }

    return `₹${Number(price).toFixed(2)}`;
  };

  const getCategoryName = (product) => {
    return product.category?.name || "No category";
  };

  const getSupplierName = (product) => {
    return product.supplier?.name || "No supplier";
  };

  const getProductDescription = (product) => {
    return product.description || "No description";
  };

  const filteredProducts = useMemo(() => {
    const keyword = searchKeyword.toLowerCase().trim();

    return products.filter((product) => {
      const categoryMatched =
        selectedCategoryId === "" ||
        String(product.category?.id) === String(selectedCategoryId);

      if (!categoryMatched) {
        return false;
      }

      if (keyword === "") {
        return true;
      }

      const searchableText = [
        product.id,
        product.name,
        product.sku,
        product.description,
        product.price,
        product.minimumStock,
        getCategoryName(product),
        getSupplierName(product),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [products, searchKeyword, selectedCategoryId]);

  const loadProductPageData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse, supplierResponse] =
        await Promise.all([
          productService.getAllProducts(),
          categoryService.getAllCategories(),
          supplierService.getAllSuppliers(),
        ]);

      setProducts(productResponse.data || []);
      setCategories(categoryResponse.data || []);
      setSuppliers(supplierResponse.data || []);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load product page data.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductPageData();
  }, []);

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
      sku: "",
      price: "",
      minimumStock: "",
      quantity: "",
      categoryId: "",
      supplierId: "",
    });

    setFormError("");
  };

  const resetEditForm = () => {
    setEditFormData({
      name: "",
      description: "",
      sku: "",
      price: "",
      minimumStock: "",
      categoryId: "",
      supplierId: "",
    });

    setEditingProductId(null);
    setFormError("");
  };

  const handleCancelAdd = () => {
    resetAddForm();
    setShowAddForm(false);
  };

  const validateProductBaseData = (productData) => {
    if (productData.name.trim() === "") {
      return "Product name is required.";
    }

    if (productData.description.trim() === "") {
      return "Product description is required.";
    }

    if (productData.sku.trim() === "") {
      return "Product SKU is required.";
    }

    if (productData.price === "") {
      return "Product price is required.";
    }

    if (Number(productData.price) < 0) {
      return "Product price cannot be negative.";
    }

    if (productData.minimumStock === "") {
      return "Minimum stock is required.";
    }

    if (Number(productData.minimumStock) < 0) {
      return "Minimum stock cannot be negative.";
    }

    if (productData.categoryId === "") {
      return "Category is required.";
    }

    if (productData.supplierId === "") {
      return "Supplier is required.";
    }

    return "";
  };

  const validateCreateProductData = (productData) => {
    const baseValidationMessage = validateProductBaseData(productData);

    if (baseValidationMessage) {
      return baseValidationMessage;
    }

    if (productData.quantity === "") {
      return "Initial quantity is required.";
    }

    if (Number(productData.quantity) < 0) {
      return "Initial quantity cannot be negative.";
    }

    return "";
  };

  const buildCreateProductRequest = (productData) => {
    return {
      name: productData.name.trim(),
      description: productData.description.trim(),
      sku: productData.sku.trim(),
      price: Number(productData.price),
      minimumStock: Number(productData.minimumStock),
      quantity: Number(productData.quantity),
      categoryId: Number(productData.categoryId),
      supplierId: Number(productData.supplierId),
    };
  };

  const buildUpdateProductRequest = (productData) => {
    return {
      name: productData.name.trim(),
      description: productData.description.trim(),
      sku: productData.sku.trim(),
      price: Number(productData.price),
      minimumStock: Number(productData.minimumStock),
      categoryId: Number(productData.categoryId),
      supplierId: Number(productData.supplierId),
    };
  };

  const handleCreateProduct = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateCreateProductData(formData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setSaving(true);

      await productService.createProduct(buildCreateProductRequest(formData));

      setSuccessMessage("Product created successfully.");
      resetAddForm();
      setShowAddForm(false);
      await loadProductPageData();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        Object.values(error.response?.data || {})[0] ||
        "Unable to create product.";

      setFormError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (product) => {
    setShowAddForm(false);
    setSuccessMessage("");
    setFormError("");

    setEditingProductId(product.id);

    setEditFormData({
      name: product.name || "",
      description: product.description || "",
      sku: product.sku || "",
      price: product.price ?? "",
      minimumStock: product.minimumStock ?? "",
      categoryId: product.category?.id || "",
      supplierId: product.supplier?.id || "",
    });
  };

  const handleUpdateProduct = async (productId) => {
    setFormError("");
    setSuccessMessage("");

    const validationMessage = validateProductBaseData(editFormData);

    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      setUpdating(true);

      await productService.updateProduct(
        productId,
        buildUpdateProductRequest(editFormData)
      );

      setSuccessMessage("Product updated successfully.");
      resetEditForm();
      await loadProductPageData();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        Object.values(error.response?.data || {})[0] ||
        "Unable to update product.";

      setFormError(errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    setFormError("");
    setSuccessMessage("");

    const confirmed = window.confirm(
      `Are you sure you want to delete product "${product.name}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingProductId(product.id);

      await productService.deleteProduct(product.id);

      setSuccessMessage("Product deleted successfully.");
      await loadProductPageData();
    } catch (error) {
      const errorMessage =
        error.response?.status === 409
          ? "Product cannot be deleted because it is connected to inventory, stock movements, or sales history."
          : error.response?.data?.message || "Unable to delete product.";

      setFormError(errorMessage);
    } finally {
      setDeletingProductId(null);
    }
  };

  const renderAddForm = () => {
    return (
      <div className="card border-0 shadow-sm mb-4 product-form-card">
        <div className="card-body">
          <div className="product-section-header mb-3">
            <div>
              <h5 className="mb-1">Add New Product</h5>
              <p className="text-muted mb-0">
                Create product details and initial inventory quantity.
              </p>
            </div>
          </div>

          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleCreateProduct}>
            <div className="product-form-grid">
              <div>
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Example: Samsung Galaxy"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">SKU</label>
                <input
                  type="text"
                  name="sku"
                  className="form-control"
                  placeholder="Example: SAM-GAL-001"
                  value={formData.sku}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div className="product-form-full">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  name="description"
                  className="form-control"
                  placeholder="Example: 512GB Black 5G Smartphone"
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="form-label">Price</label>
                <input
                  type="number"
                  name="price"
                  className="form-control"
                  placeholder="Example: 25000"
                  value={formData.price}
                  onChange={handleInputChange}
                  disabled={saving}
                  min="0"
                />
              </div>

              <div>
                <label className="form-label">Minimum Stock</label>
                <input
                  type="number"
                  name="minimumStock"
                  className="form-control"
                  placeholder="Example: 5"
                  value={formData.minimumStock}
                  onChange={handleInputChange}
                  disabled={saving}
                  min="0"
                />
              </div>

              <div>
                <label className="form-label">Initial Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  className="form-control"
                  placeholder="Example: 10"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  disabled={saving}
                  min="0"
                />
              </div>

              <div>
                <label className="form-label">Category</label>
                <select
                  name="categoryId"
                  className="form-select"
                  value={formData.categoryId}
                  onChange={handleInputChange}
                  disabled={saving}
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Supplier</label>
                <select
                  name="supplierId"
                  className="form-select"
                  value={formData.supplierId}
                  onChange={handleInputChange}
                  disabled={saving}
                >
                  <option value="">Select Supplier</option>

                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="product-form-actions">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleCancelAdd}
                disabled={saving}
              >
                Cancel
              </button>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderEditFormFields = () => {
    return (
      <div className="product-edit-grid">
        <div>
          <label className="form-label">Product Name</label>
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
          <label className="form-label">SKU</label>
          <input
            type="text"
            name="sku"
            className="form-control form-control-sm"
            value={editFormData.sku}
            onChange={handleEditInputChange}
            disabled={updating}
          />
        </div>

        <div className="product-edit-full">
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

        <div>
          <label className="form-label">Category</label>
          <select
            name="categoryId"
            className="form-select form-select-sm"
            value={editFormData.categoryId}
            onChange={handleEditInputChange}
            disabled={updating}
          >
            <option value="">Select Category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Supplier</label>
          <select
            name="supplierId"
            className="form-select form-select-sm"
            value={editFormData.supplierId}
            onChange={handleEditInputChange}
            disabled={updating}
          >
            <option value="">Select Supplier</option>

            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Price</label>
          <input
            type="number"
            name="price"
            className="form-control form-control-sm"
            value={editFormData.price}
            onChange={handleEditInputChange}
            disabled={updating}
            min="0"
          />
        </div>

        <div>
          <label className="form-label">Minimum Stock</label>
          <input
            type="number"
            name="minimumStock"
            className="form-control form-control-sm"
            value={editFormData.minimumStock}
            onChange={handleEditInputChange}
            disabled={updating}
            min="0"
          />
        </div>
      </div>
    );
  };

  const renderProductActions = (product, isEditing, isDeleting) => {
    if (!canManageProducts) {
      return null;
    }

    if (isEditing) {
      return (
        <div className="product-action-area">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => handleUpdateProduct(product.id)}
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
      <div className="product-action-area">
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => handleStartEdit(product)}
          disabled={isDeleting}
        >
          <i className="bi bi-pencil me-1"></i>
          Edit
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={() => handleDeleteProduct(product)}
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
          <i className="bi bi-box-seam"></i>
        </div>

        <h6 className="mt-3">
          {products.length === 0 ? "No products found" : "No matching products found"}
        </h6>

        <p className="text-muted mb-0">
          {products.length === 0
            ? "Create your first product to start managing inventory."
            : "Try another search keyword or category."}
        </p>
      </div>
    );
  };

  const renderDesktopGridRows = () => {
    return (
      <div className="product-desktop-grid-table">
        {filteredProducts.map((product) => {
          const isEditing = editingProductId === product.id;
          const isDeleting = deletingProductId === product.id;

          if (isEditing) {
            return (
              <div className="product-grid-edit-panel" key={product.id}>
                <div className="product-grid-edit-header">
                  <div>
                    <h6 className="mb-1">Edit Product</h6>
                    <p className="text-muted mb-0">{product.name}</p>
                  </div>

                  {renderProductActions(product, isEditing, isDeleting)}
                </div>

                {renderEditFormFields()}
              </div>
            );
          }

          return (
            <div
              className={
                canManageProducts
                  ? "product-grid-row product-grid-admin"
                  : "product-grid-row product-grid-view"
              }
              key={product.id}
            >
              <div>{product.id}</div>

              <div>
                <strong>{product.name}</strong>

                {product.description && (
                  <span className="product-grid-description">
                    {product.description}
                  </span>
                )}
              </div>

              <div>
                <span className="badge text-bg-light border">{product.sku}</span>
              </div>

              <div>{getCategoryName(product)}</div>
              <div>{getSupplierName(product)}</div>
              <div>{formatPrice(product.price)}</div>
              <div>{product.minimumStock}</div>

              {canManageProducts && (
                <div>{renderProductActions(product, isEditing, isDeleting)}</div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMobileCards = () => {
    return (
      <div className="product-mobile-list product-mobile-compact-list">
        {filteredProducts.map((product) => {
          const isEditing = editingProductId === product.id;
          const isDeleting = deletingProductId === product.id;

          return (
            <div
              className={
                isEditing
                  ? "product-mobile-card product-mobile-compact-card product-mobile-card-editing"
                  : "product-mobile-card product-mobile-compact-card"
              }
              key={product.id}
            >
              {!isEditing ? (
                <>
                  <div className="product-mobile-compact-top">
                    <h6>{product.name}</h6>
                    <strong>{formatPrice(product.price)}</strong>
                  </div>

                  <div className="product-mobile-compact-description">
                    {getProductDescription(product)}
                  </div>

                  <div className="product-mobile-compact-badges">
                    <span className="badge text-bg-light border">
                      SKU: {product.sku}
                    </span>

                    <span className="badge text-bg-secondary">
                      Min: {product.minimumStock}
                    </span>
                  </div>

                  <div className="product-mobile-compact-meta">
                    <span>{getCategoryName(product)}</span>
                    <span>{getSupplierName(product)}</span>
                  </div>
                </>
              ) : (
                <div className="product-mobile-edit-area">
                  <h6 className="mb-3">Edit Product</h6>
                  {renderEditFormFields()}
                </div>
              )}

              {canManageProducts && (
                <div className="product-mobile-actions product-mobile-compact-actions">
                  {renderProductActions(product, isEditing, isDeleting)}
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
          <p className="mb-0 text-muted">Loading product page data...</p>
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
            onClick={loadProductPageData}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-page">
      {!canManageProducts && (
        <div className="alert alert-info" role="alert">
          You are logged in as STAFF. You can view products, but only ADMIN can
          add, edit, or delete products.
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

      {categories.length === 0 && (
        <div className="alert alert-warning" role="alert">
          No categories found. Create at least one category before adding a
          product.
        </div>
      )}

      {suppliers.length === 0 && (
        <div className="alert alert-warning" role="alert">
          No suppliers found. Create at least one supplier before adding a
          product.
        </div>
      )}

      <div className="product-page-toolbar mb-3">
        <div>
          <h5 className="mb-1">Product Records</h5>
          <p className="text-muted mb-0">
            Manage product details, SKU, price, category, and supplier.
          </p>
        </div>

        {canManageProducts && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowAddForm(true);
              resetEditForm();
              setSuccessMessage("");
              setFormError("");
            }}
            disabled={
              showAddForm || categories.length === 0 || suppliers.length === 0
            }
          >
            <i className="bi bi-plus-circle me-1"></i>
            Add Product
          </button>
        )}
      </div>

      {canManageProducts && showAddForm && renderAddForm()}

      <div className="card border-0 shadow-sm mb-2 product-search-card product-mobile-optimized-search">
        <div className="card-body">
          <div className="product-search-row">
            <div>
              <label className="form-label">Search Product</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search product, SKU, category, supplier, price"
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setSearchKeyword("")}
              disabled={searchKeyword.trim() === ""}
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="product-category-sticky-wrapper">
        <div className="product-category-tabs">
          <button
            type="button"
            className={
              selectedCategoryId === ""
                ? "product-category-tab product-category-tab-active"
                : "product-category-tab"
            }
            onClick={() => setSelectedCategoryId("")}
          >
            All
          </button>

          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={
                String(selectedCategoryId) === String(category.id)
                  ? "product-category-tab product-category-tab-active"
                  : "product-category-tab"
              }
              onClick={() => setSelectedCategoryId(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="product-result-count">
          Showing {filteredProducts.length} of {products.length} products
        </div>

        <div
          className={
            canManageProducts
              ? "product-grid-header product-grid-admin"
              : "product-grid-header product-grid-view"
          }
        >
          <div>ID</div>
          <div>Product</div>
          <div>SKU</div>
          <div>Category</div>
          <div>Supplier</div>
          <div>Price</div>
          <div>Min Stock</div>

          {canManageProducts && <div>Actions</div>}
        </div>
      </div>

      <div className="card border-0 shadow-sm product-table-card">
        <div className="card-body product-list-card-body">
          {filteredProducts.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              {renderDesktopGridRows()}
              {renderMobileCards()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductPage;