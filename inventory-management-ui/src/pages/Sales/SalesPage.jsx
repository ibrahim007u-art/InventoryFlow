import { useEffect, useMemo, useState } from "react";
import salesService from "../../services/salesService";
import categoryService from "../../services/categoryService";
import inventoryService from "../../services/inventoryService";

function SalesPage() {
  const [searchKeyword, setSearchKeyword] = useState("");

  const [categories, setCategories] = useState([]);
  const [inventoryProducts, setInventoryProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const [cartItems, setCartItems] = useState([]);
  const [customerName, setCustomerName] = useState("Walk-in Customer");

  const [loading, setLoading] = useState(true);
  const [selling, setSelling] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [invoice, setInvoice] = useState(null);

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return "₹0.00";
    }

    return `₹${Number(price).toFixed(2)}`;
  };

  const sortByName = (items) => {
    return [...items].sort((first, second) =>
      (first.name || "").localeCompare(second.name || "")
    );
  };

  const getProductPrice = (product) => {
    return Number(product.price ?? product.sellingPrice ?? 0);
  };

  const getProductDescription = (product) => {
    return product.description || product.sku || "No description";
  };

  const getAvailableStock = (productId) => {
    const product = inventoryProducts.find((item) => item.id === productId);
    return Number(product?.quantity ?? 0);
  };

  const getCartQuantity = (productId) => {
    const cartItem = cartItems.find((item) => item.productId === productId);
    return cartItem?.quantity || 0;
  };

  const canAddProduct = (product) => {
    const availableStock = Number(product.quantity ?? 0);
    const cartQuantity = getCartQuantity(product.id);

    return availableStock > cartQuantity;
  };

  const calculateCartTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getInvoiceItems = () => {
    return invoice?.items || invoice?.saleItems || invoice?.invoiceItems || [];
  };

  const getInvoiceTotal = () => {
    return invoice?.totalAmount ?? invoice?.grandTotal ?? invoice?.amount ?? 0;
  };

  const getInvoiceNumber = () => {
    return (
      invoice?.invoiceNumber ||
      invoice?.invoiceNo ||
      `INV-${invoice?.invoiceId || invoice?.id || ""}`
    );
  };

  const getInvoiceCustomerName = () => {
    return invoice?.customerName || invoice?.customer || customerName || "Walk-in Customer";
  };

  const getInvoiceItemProductName = (item) => {
    return item.productName || item.name || item.product?.name || "-";
  };

  const getInvoiceItemUnitPrice = (item) => {
    return item.unitPrice ?? item.price ?? 0;
  };

  const getInvoiceItemLineTotal = (item) => {
    return item.lineTotal ?? item.total ?? getInvoiceItemUnitPrice(item) * Number(item.quantity ?? 0);
  };

  // Stage 1: Load categories and products with stock
  const loadQuickPickData = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoryResponse, inventoryResponse] = await Promise.all([
        categoryService.getAllCategories(),
        inventoryService.getAllInventory(),
      ]);

      const sortedCategories = sortByName(categoryResponse.data || []);

      const productsWithStock = (inventoryResponse.data || [])
        .filter((inventory) => inventory.product)
        .map((inventory) => ({
          ...inventory.product,
          inventoryId: inventory.id,
          quantity: Number(inventory.quantity ?? 0),
        }));

      setCategories(sortedCategories);
      setInventoryProducts(sortByName(productsWithStock));
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load billing products.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuickPickData();
  }, []);

  // Stage 2: Fast local product filtering for billing
const displayedProducts = useMemo(() => {
  const keyword = searchKeyword.toLowerCase().trim();

  return inventoryProducts.filter((product) => {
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
      product.name,
      product.sku,
      product.description,
      product.price,
      product.category?.name,
      product.categoryName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(keyword);
  });
}, [inventoryProducts, selectedCategoryId, searchKeyword]);

  const handleSearchProduct = (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setInvoice(null);
  };

  // Stage 3: Cart operations
  const handleAddToCart = (product) => {
    setError("");
    setSuccessMessage("");
    setInvoice(null);

    if (!canAddProduct(product)) {
      setError("Selected quantity is greater than available stock.");
      return;
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.productId === product.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentItems,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: getProductPrice(product),
          quantity: 1,
        },
      ];
    });
  };

  const handleQuickDecreaseProduct = (productId) => {
    setError("");

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === productId);

      if (!existingItem) {
        return currentItems;
      }

      if (existingItem.quantity <= 1) {
        return currentItems.filter((item) => item.productId !== productId);
      }

      return currentItems.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      );
    });
  };

  const handleIncreaseQuantity = (productId) => {
    const availableStock = getAvailableStock(productId);
    const currentQuantity = getCartQuantity(productId);

    if (currentQuantity >= availableStock) {
      setError("Selected quantity is greater than available stock.");
      return;
    }

    setError("");

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const handleDecreaseQuantity = (productId) => {
    setError("");

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId) => {
    setError("");

    setCartItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId)
    );
  };

  const clearSale = () => {
    setSearchKeyword("");
    setCartItems([]);
    setCustomerName("Walk-in Customer");
    setSelectedCategoryId("");
    setError("");
    setSuccessMessage("");
    setInvoice(null);
  };

  // Stage 4: Complete sale
  const handleCompleteSale = async () => {
    setError("");
    setSuccessMessage("");
    setInvoice(null);

    if (cartItems.length === 0) {
      setError("Add at least one product to cart.");
      return;
    }

    try {
      setSelling(true);

      const saleData = {
        customerName: customerName.trim() || "Walk-in Customer",
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const response = await salesService.createSale(saleData);

      setInvoice(response.data);
      setCartItems([]);
      setSearchKeyword("");
      setSelectedCategoryId("");
      setSuccessMessage("Sale completed successfully.");

      await loadQuickPickData();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        Object.values(error.response?.data || {})[0] ||
        "Unable to complete sale.";

      setError(errorMessage);
    } finally {
      setSelling(false);
    }
  };

  const renderProductTile = (product) => {
    const availableStock = Number(product.quantity ?? 0);
    const cartQuantity = getCartQuantity(product.id);
    const outOfStock = availableStock <= 0;
    const lowStock =
      !outOfStock &&
      availableStock <= Number(product.minimumStock ?? 0);

    return (
      <div className="sales-zepto-product-card" key={product.id}>
        <div className="sales-zepto-product-top">
          <div className="sales-zepto-product-name">{product.name}</div>

          <div className="sales-zepto-product-price">
            {formatPrice(getProductPrice(product))}
          </div>
        </div>

        <div className="sales-zepto-product-description">
          {getProductDescription(product)}
        </div>

        <div className="sales-zepto-product-bottom">
          <span
            className={
              outOfStock
                ? "badge text-bg-danger"
                : lowStock
                ? "badge text-bg-warning"
                : "badge text-bg-success"
            }
          >
            {outOfStock ? "Out" : `Stock ${availableStock}`}
          </span>

          {cartQuantity > 0 ? (
            <div className="sales-zepto-stepper">
              <button
                type="button"
                onClick={() => handleQuickDecreaseProduct(product.id)}
                disabled={selling}
              >
                -
              </button>

              <strong>{cartQuantity}</strong>

              <button
                type="button"
                onClick={() => handleAddToCart(product)}
                disabled={selling || !canAddProduct(product)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="sales-zepto-add-button"
              onClick={() => handleAddToCart(product)}
              disabled={selling || outOfStock}
            >
              <i className="bi bi-plus-lg me-1"></i>
              Add
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderCartItems = () => {
    if (cartItems.length === 0) {
      return (
        <div className="text-center py-4 text-muted border rounded sales-empty-cart">
          <i className="bi bi-cart fs-1"></i>
          <p className="mt-2 mb-0">Cart is empty.</p>
        </div>
      );
    }

    return (
      <div className="sales-zepto-cart-items">
        {cartItems.map((item) => (
          <div className="sales-zepto-cart-item" key={item.productId}>
            <div className="sales-zepto-cart-info">
              <strong>{item.name}</strong>
              <span>{formatPrice(item.price)} × {item.quantity}</span>
            </div>

            <div className="sales-zepto-cart-controls">
              <button
                type="button"
                onClick={() => handleDecreaseQuantity(item.productId)}
                disabled={selling || item.quantity === 1}
              >
                -
              </button>

              <strong>{item.quantity}</strong>

              <button
                type="button"
                onClick={() => handleIncreaseQuantity(item.productId)}
                disabled={selling}
              >
                +
              </button>

              <button
                type="button"
                className="sales-zepto-cart-remove"
                onClick={() => handleRemoveFromCart(item.productId)}
                disabled={selling}
              >
                <i className="bi bi-trash"></i>
              </button>
            </div>

            <strong className="sales-zepto-cart-total">
              {formatPrice(item.price * item.quantity)}
            </strong>
          </div>
        ))}
      </div>
    );
  };

  const renderInvoiceItems = () => {
    const invoiceItems = getInvoiceItems();

    if (invoiceItems.length === 0) {
      return null;
    }

    return (
      <div className="sales-zepto-invoice-items">
        {invoiceItems.map((item, index) => (
          <div className="sales-zepto-invoice-item" key={index}>
            <div>
              <strong>{getInvoiceItemProductName(item)}</strong>
              <span>
                Qty {item.quantity} × {formatPrice(getInvoiceItemUnitPrice(item))}
              </span>
            </div>

            <strong>{formatPrice(getInvoiceItemLineTotal(item))}</strong>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="mb-0 text-muted">Loading billing products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sales-page sales-zepto-page">
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="alert">
          {successMessage}
        </div>
      )}

      <div className="sales-mobile-cart-strip">
        <div>
          <strong>{getCartItemCount()} items</strong>
          <div className="small text-muted">{formatPrice(calculateCartTotal())}</div>
        </div>

        <a className="btn btn-primary btn-sm" href="#sales-cart-section">
          View Cart
        </a>
      </div>

      <div className="sales-zepto-layout">
        <div className="card border-0 shadow-sm sales-zepto-panel">
          <div className="card-body">
            <div className="sales-zepto-header mb-3">
              <div>
                <h5 className="mb-1">Quick Billing</h5>
                <p className="text-muted mb-0">
                  Search, pick products, and add to cart quickly.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={clearSale}
                disabled={selling}
              >
                Clear
              </button>
            </div>

            <form onSubmit={handleSearchProduct} className="sales-zepto-search-form">
              <div className="sales-zepto-search-row">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search product, SKU, description, category, or price"
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  disabled={selling}
                />

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={selling}
                >
                  <i className="bi bi-search me-1"></i>
                  Search
                </button>
              </div>
            </form>

            <div className="sales-zepto-category-sticky-wrapper">
  <div className="sales-zepto-category-tabs">
    <button
      type="button"
      className={
        selectedCategoryId === ""
          ? "sales-zepto-category-tab sales-zepto-category-tab-active"
          : "sales-zepto-category-tab"
      }
      onClick={() => setSelectedCategoryId("")}
      disabled={selling}
    >
      All
    </button>

    {categories.map((category) => (
      <button
        type="button"
        key={category.id}
        className={
          String(selectedCategoryId) === String(category.id)
            ? "sales-zepto-category-tab sales-zepto-category-tab-active"
            : "sales-zepto-category-tab"
        }
        onClick={() => setSelectedCategoryId(category.id)}
        disabled={selling}
      >
        {category.name}
      </button>
    ))}
  </div>
</div>

            <div className="sales-zepto-products-header">
              <div>
                <strong>Products</strong>
                <span>
                  Showing {displayedProducts.length} of {inventoryProducts.length}
                </span>
              </div>

              {searchKeyword.trim() !== "" && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setSearchKeyword("")}
                  disabled={selling}
                >
                  Clear Search
                </button>
              )}
            </div>

            <div className="sales-zepto-products-area">
              {displayedProducts.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-box-seam fs-1"></i>
                  <p className="mt-2 mb-0">No products found.</p>
                </div>
              ) : (
                <div className="sales-zepto-product-grid">
                  {displayedProducts.map((product) => renderProductTile(product))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className="card border-0 shadow-sm sales-zepto-cart-panel"
          id="sales-cart-section"
        >
          <div className="card-body">
            <div className="sales-zepto-cart-header">
              <div>
                <h5 className="mb-1">Cart</h5>
                <p className="text-muted mb-0">
                  {getCartItemCount()} items selected
                </p>
              </div>

              <span className="badge text-bg-primary">
                {formatPrice(calculateCartTotal())}
              </span>
            </div>

            <div className="mt-3 mb-3">
              <label className="form-label">Customer Name</label>
              <input
                type="text"
                className="form-control"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                disabled={selling}
              />
            </div>

            {renderCartItems()}

            <div className="sales-zepto-total-box mt-3">
              <span>Grand Total</span>
              <strong>{formatPrice(calculateCartTotal())}</strong>
            </div>

            <button
              type="button"
              className="btn btn-success w-100 mt-3 sales-zepto-complete-button"
              onClick={handleCompleteSale}
              disabled={selling || cartItems.length === 0}
            >
              {selling ? "Completing Sale..." : "Complete Sale"}
            </button>
          </div>
        </div>
      </div>

      {invoice && (
        <div className="card border-0 shadow-sm mt-3 sales-zepto-invoice-card">
          <div className="card-body">
            <div className="sales-zepto-invoice-header mb-3">
              <div>
                <h5 className="mb-1">Invoice Created</h5>
                <p className="text-muted mb-0">
                  Invoice Number: <strong>{getInvoiceNumber()}</strong>
                </p>
              </div>

              <span className="badge text-bg-success">Completed</span>
            </div>

            <div className="sales-zepto-invoice-meta">
              <div>
                <span>Customer</span>
                <strong>{getInvoiceCustomerName()}</strong>
              </div>

              <div>
                <span>Invoice ID</span>
                <strong>{invoice.invoiceId || invoice.id || "-"}</strong>
              </div>

              <div>
                <span>Total</span>
                <strong>{formatPrice(getInvoiceTotal())}</strong>
              </div>
            </div>

            {renderInvoiceItems()}
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesPage;