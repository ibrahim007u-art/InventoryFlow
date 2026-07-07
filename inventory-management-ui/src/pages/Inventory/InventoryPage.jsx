import { useEffect, useState } from "react";
import inventoryService from "../../services/inventoryService";
import { isAdmin } from "../../utils/authUtil";

function InventoryPage() {
  const canManageInventory = isAdmin();

  const [inventories, setInventories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedInventory, setSelectedInventory] = useState(null);
  const [stockActionType, setStockActionType] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");

  const [searchKeyword, setSearchKeyword] = useState("");

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return "₹0.00";
    }

    return `₹${Number(price).toFixed(2)}`;
  };

  const getProductName = (inventory) => {
    return inventory.product?.name || "No product";
  };

  const getProductSku = (inventory) => {
    return inventory.product?.sku || "-";
  };

  const getProductCategory = (inventory) => {
    return inventory.product?.category?.name || "No category";
  };

  const getProductSupplier = (inventory) => {
    return inventory.product?.supplier?.name || "No supplier";
  };

  const getProductPrice = (inventory) => {
    return Number(inventory.product?.price ?? inventory.product?.sellingPrice ?? 0);
  };

  const getMinimumStock = (inventory) => {
    return Number(inventory.product?.minimumStock ?? 0);
  };

  const getInventoryQuantity = (inventory) => {
    return Number(inventory.quantity ?? 0);
  };

  const getInventoryValue = (inventory) => {
    return getProductPrice(inventory) * getInventoryQuantity(inventory);
  };

  const getStockStatus = (inventory) => {
    const quantity = getInventoryQuantity(inventory);
    const minimumStock = getMinimumStock(inventory);

    if (quantity === 0) {
      return "Out Of Stock";
    }

    if (quantity <= minimumStock) {
      return "Low Stock";
    }

    return "In Stock";
  };

  const getStockStatusBadge = (status) => {
    if (status === "Out Of Stock") {
      return "text-bg-danger";
    }

    if (status === "Low Stock") {
      return "text-bg-warning";
    }

    return "text-bg-success";
  };

  const isInlineFormOpen = (inventory) => {
    return selectedInventory?.id === inventory.id;
  };

  const getActionTitle = () => {
    if (stockActionType === "ADD") {
      return "Add Stock";
    }

    if (stockActionType === "REDUCE") {
      return "Reduce Stock";
    }

    return "Update Stock";
  };

  const getActionButtonClass = () => {
    if (stockActionType === "ADD") {
      return "btn-success";
    }

    return "btn-warning";
  };

  const getPreviewQuantity = () => {
    const currentQuantity = Number(selectedInventory?.quantity ?? 0);
    const quantity = Number(stockQuantity || 0);

    if (stockActionType === "ADD") {
      return currentQuantity + quantity;
    }

    if (stockActionType === "REDUCE") {
      return Math.max(currentQuantity - quantity, 0);
    }

    return currentQuantity;
  };

  // Stage 1: Load inventory data
  const loadInventories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await inventoryService.getAllInventory();

      setInventories(response.data || []);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load inventory.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventories();
  }, []);

  // Stage 2: Search inventory records
  const filteredInventories = inventories.filter((inventory) => {
    const keyword = searchKeyword.toLowerCase().trim();

    if (keyword === "") {
      return true;
    }

    const productName = getProductName(inventory).toLowerCase();
    const sku = getProductSku(inventory).toLowerCase();
    const category = getProductCategory(inventory).toLowerCase();
    const supplier = getProductSupplier(inventory).toLowerCase();
    const status = getStockStatus(inventory).toLowerCase();
    const quantity = String(getInventoryQuantity(inventory));
    const minimumStock = String(getMinimumStock(inventory));
    const price = String(getProductPrice(inventory));

    return (
      productName.includes(keyword) ||
      sku.includes(keyword) ||
      category.includes(keyword) ||
      supplier.includes(keyword) ||
      status.includes(keyword) ||
      quantity.includes(keyword) ||
      minimumStock.includes(keyword) ||
      price.includes(keyword)
    );
  });

  const openStockForm = (inventory, actionType) => {
    setSelectedInventory(inventory);
    setStockActionType(actionType);
    setStockQuantity("1");
    setFormError("");
    setSuccessMessage("");
  };

  const closeStockForm = () => {
    setSelectedInventory(null);
    setStockActionType("");
    setStockQuantity("");
    setFormError("");
  };

  const increaseInputQuantity = () => {
    setStockQuantity((currentValue) => {
      const currentNumber = Number(currentValue || 0);
      return String(currentNumber + 1);
    });
  };

  const decreaseInputQuantity = () => {
    setStockQuantity((currentValue) => {
      const currentNumber = Number(currentValue || 0);

      if (currentNumber <= 1) {
        return "1";
      }

      return String(currentNumber - 1);
    });
  };

  // Stage 3: Add or reduce stock
  const handleStockSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const quantity = Number(stockQuantity);
    const currentQuantity = Number(selectedInventory?.quantity ?? 0);

    if (stockQuantity === "") {
      setFormError("Quantity is required.");
      return;
    }

    if (quantity <= 0) {
      setFormError("Quantity must be greater than 0.");
      return;
    }

    if (!selectedInventory?.id) {
      setFormError("Inventory record is missing.");
      return;
    }

    if (stockActionType === "REDUCE" && quantity > currentQuantity) {
      setFormError(`Cannot reduce more than current quantity (${currentQuantity}).`);
      return;
    }

    try {
      setSaving(true);

      const stockData = {
        quantity,
      };

      if (stockActionType === "ADD") {
        await inventoryService.addStock(selectedInventory.id, stockData);
        setSuccessMessage(
          `Stock added successfully for ${getProductName(selectedInventory)}.`
        );
      }

      if (stockActionType === "REDUCE") {
        await inventoryService.reduceStock(selectedInventory.id, stockData);
        setSuccessMessage(
          `Stock reduced successfully for ${getProductName(selectedInventory)}.`
        );
      }

      closeStockForm();
      await loadInventories();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        Object.values(error.response?.data || {})[0] ||
        "Unable to update stock.";

      setFormError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const renderEmptyState = () => {
    return (
      <div className="text-center py-5">
        <div className="fs-1 text-muted">
          <i className="bi bi-box-seam"></i>
        </div>

        <h6 className="mt-3">
          {inventories.length === 0
            ? "No inventory records found"
            : "No matching inventory records found"}
        </h6>

        <p className="text-muted mb-0">
          {inventories.length === 0
            ? "Create products first to generate inventory records."
            : "Try searching with another keyword."}
        </p>
      </div>
    );
  };

  const renderStockActionForm = (inventory) => {
    return (
      <form className="inventory-inline-action-form" onSubmit={handleStockSubmit}>
        <div
          className={
            stockActionType === "ADD"
              ? "small fw-semibold text-success mb-2"
              : "small fw-semibold text-warning mb-2"
          }
        >
          {getActionTitle()}
        </div>

        <div className="inventory-inline-product-name">
          {getProductName(inventory)}
        </div>

        <div className="small text-muted mb-2">
          Current: {getInventoryQuantity(inventory)} → After:{" "}
          <strong>{getPreviewQuantity()}</strong>
        </div>

        <div className="input-group input-group-sm inventory-inline-quantity-control">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={decreaseInputQuantity}
            disabled={saving || Number(stockQuantity || 0) <= 1}
          >
            -
          </button>

          <input
            type="number"
            className="form-control text-center"
            value={stockQuantity}
            min="1"
            onChange={(event) => setStockQuantity(event.target.value)}
            disabled={saving}
          />

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={increaseInputQuantity}
            disabled={saving}
          >
            +
          </button>
        </div>

        {formError && (
          <div className="small text-danger mt-2">
            {formError}
          </div>
        )}

        <div className="inventory-inline-action-buttons">
          <button
            type="submit"
            className={`btn btn-sm ${getActionButtonClass()}`}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save"}
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={closeStockForm}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  };

  const renderActionButtons = (inventory) => {
    const quantity = getInventoryQuantity(inventory);

    if (!canManageInventory) {
      return null;
    }

    if (isInlineFormOpen(inventory)) {
      return renderStockActionForm(inventory);
    }

    return (
      <div className="inventory-actions">
        <button
          type="button"
          className="btn btn-sm btn-outline-success"
          onClick={() => openStockForm(inventory, "ADD")}
          disabled={saving}
        >
          <i className="bi bi-plus-circle me-1"></i>
          Add
        </button>

        <button
          type="button"
          className="btn btn-sm btn-outline-warning"
          onClick={() => openStockForm(inventory, "REDUCE")}
          disabled={saving || quantity === 0}
        >
          <i className="bi bi-dash-circle me-1"></i>
          Reduce
        </button>
      </div>
    );
  };

  const renderDesktopTable = () => {
    return (
      <div className="inventory-desktop-table">
        <table className="table align-middle inventory-table">
          <thead>
            <tr>
              <th className="inventory-product-col">Product</th>
              <th className="inventory-source-col">Category / Supplier</th>
              <th className="inventory-price-col">Price</th>
              <th className="inventory-stock-col">Stock</th>
              <th className="inventory-status-col">Status</th>

              {canManageInventory && (
                <th className="inventory-actions-col">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {filteredInventories.map((inventory) => {
              const status = getStockStatus(inventory);

              return (
                <tr key={inventory.id}>
                  <td>
                    <strong>{getProductName(inventory)}</strong>

                    <div className="small text-muted">
                      SKU: {getProductSku(inventory)}
                    </div>

                    {inventory.product?.description && (
                      <div className="small text-muted">
                        {inventory.product.description}
                      </div>
                    )}
                  </td>

                  <td>
                    <div>
                      <strong>{getProductCategory(inventory)}</strong>
                    </div>

                    <div className="small text-muted">
                      Supplier: {getProductSupplier(inventory)}
                    </div>
                  </td>

                  <td>{formatPrice(getProductPrice(inventory))}</td>

                  <td>
                    <div>
                      <strong>Qty: {getInventoryQuantity(inventory)}</strong>
                    </div>

                    <div className="small text-muted">
                      Min: {getMinimumStock(inventory)}
                    </div>
                  </td>

                  <td>
                    <span className={`badge ${getStockStatusBadge(status)}`}>
                      {status}
                    </span>
                  </td>

                  {canManageInventory && (
                    <td>{renderActionButtons(inventory)}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderMobileCards = () => {
    return (
      <div className="inventory-mobile-list">
        {filteredInventories.map((inventory) => {
          const status = getStockStatus(inventory);

          return (
            <div className="inventory-mobile-card" key={inventory.id}>
              <div className="inventory-mobile-card-header">
                <div>
                  <h6 className="mb-1">{getProductName(inventory)}</h6>
                  <div className="small text-muted">
                    SKU: {getProductSku(inventory)}
                  </div>
                </div>

                <span className={`badge ${getStockStatusBadge(status)}`}>
                  {status}
                </span>
              </div>

              {inventory.product?.description && (
                <p className="small text-muted mt-2 mb-0">
                  {inventory.product.description}
                </p>
              )}

              <div className="inventory-mobile-meta-grid">
                <div>
                  <span>Category</span>
                  <strong>{getProductCategory(inventory)}</strong>
                </div>

                <div>
                  <span>Supplier</span>
                  <strong>{getProductSupplier(inventory)}</strong>
                </div>

                <div>
                  <span>Price</span>
                  <strong>{formatPrice(getProductPrice(inventory))}</strong>
                </div>

                <div>
                  <span>Inventory Value</span>
                  <strong>{formatPrice(getInventoryValue(inventory))}</strong>
                </div>
              </div>

              <div className="inventory-mobile-stock-box">
                <div>
                  <span>Current Quantity</span>
                  <strong>{getInventoryQuantity(inventory)}</strong>
                </div>

                <div>
                  <span>Minimum Stock</span>
                  <strong>{getMinimumStock(inventory)}</strong>
                </div>
              </div>

              {canManageInventory && (
                <div className="inventory-mobile-actions">
                  {renderActionButtons(inventory)}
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
          <p className="mb-0 text-muted">Loading inventory...</p>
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
            onClick={loadInventories}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-page">
      {!canManageInventory && (
        <div className="alert alert-info" role="alert">
          You are logged in as STAFF. You can view inventory, but only ADMIN can
          add or reduce stock.
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="alert">
          {successMessage}
        </div>
      )}

      {/* Stage 4: Search and page summary */}
      <div className="card border-0 shadow-sm mb-3 inventory-search-card">
        <div className="card-body">
          <div className="inventory-search-header">
            <div>
              <h5 className="mb-1">Inventory Records</h5>
              <p className="text-muted mb-0">
                Search stock by product, SKU, category, supplier, status, quantity, or price.
              </p>
            </div>

            <span className="badge text-bg-light border inventory-count-badge">
              {filteredInventories.length} / {inventories.length}
            </span>
          </div>

          <div className="row g-3 align-items-end mt-1">
            <div className="col-md-8">
              <label className="form-label">Search Inventory</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search product, SKU, category, supplier, status, quantity, or price"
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
        </div>
      </div>

      {/* Stage 5: Desktop table and mobile card view */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {filteredInventories.length === 0 ? (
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

export default InventoryPage;