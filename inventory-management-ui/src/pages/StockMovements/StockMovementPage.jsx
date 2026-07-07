import { useEffect, useMemo, useState } from "react";
import stockMovementService from "../../services/stockMovementService";

function StockMovementPage() {
  const currentDate = new Date();

  const [movements, setMovements] = useState([]);
  const [selectedMovement, setSelectedMovement] = useState(null);

  const [filterType, setFilterType] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState(String(currentDate.getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(currentDate.getMonth() + 1));
  const [selectedWeek, setSelectedWeek] = useState("1");
  const [selectedDate, setSelectedDate] = useState(formatDateForInput(currentDate));

  const [movementTypeFilter, setMovementTypeFilter] = useState("ALL");
  const [selectedProductKey, setSelectedProductKey] = useState("ALL");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const monthNames = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const formatDateTime = (dateValue) => {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatShortDate = (dateValue) => {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const normalizeMovementList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;

    return [];
  };

  const getMovementId = (movement) => {
    return movement?.id ?? movement?.movementId ?? movement?.stockMovementId;
  };

  const getProduct = (movement) => {
    return (
      movement?.product || {
        id: movement?.productId,
        name: movement?.productName,
        sku: movement?.sku,
        category: movement?.category,
        supplier: movement?.supplier,
      }
    );
  };

  const getProductKey = (movement) => {
    const product = getProduct(movement);

    return String(
      product?.id ??
        product?.productId ??
        product?.sku ??
        product?.name ??
        "UNKNOWN"
    );
  };

  const getProductName = (movement) => {
    const product = getProduct(movement);

    return product?.name || movement?.productName || "Unknown Product";
  };

  const getProductSku = (movement) => {
    const product = getProduct(movement);

    return product?.sku || movement?.sku || "-";
  };

  const getProductCategory = (movement) => {
    const product = getProduct(movement);

    return product?.category?.name || product?.categoryName || movement?.categoryName || "-";
  };

  const getProductSupplier = (movement) => {
    const product = getProduct(movement);

    return product?.supplier?.name || product?.supplierName || movement?.supplierName || "-";
  };

  const getRawMovementType = (movement) => {
    return String(
      movement?.movementType ||
        movement?.type ||
        movement?.stockMovementType ||
        ""
    ).toUpperCase();
  };

  const getMovementQuantity = (movement) => {
    return Number(
      movement?.quantityChange ??
        movement?.quantity ??
        movement?.changeQuantity ??
        movement?.stockChange ??
        0
    );
  };

  const getNormalizedMovementType = (movement) => {
    const rawType = getRawMovementType(movement);
    const quantity = getMovementQuantity(movement);

    if (rawType.includes("ADD") || rawType.includes("IN")) return "IN";
    if (rawType.includes("REMOVE") || rawType.includes("OUT") || rawType.includes("SALE")) return "OUT";
    if (quantity > 0) return "IN";
    if (quantity < 0) return "OUT";

    return rawType || "UNKNOWN";
  };

  const getMovementDate = (movement) => {
    return (
      movement?.movementDate ||
      movement?.createdAt ||
      movement?.updatedAt ||
      movement?.date
    );
  };

  const getMovementNote = (movement) => {
    return (
      movement?.note ||
      movement?.reason ||
      movement?.description ||
      movement?.remarks ||
      "-"
    );
  };

  const getMovementSource = (movement) => {
    const note = getMovementNote(movement).toLowerCase();
    const type = getNormalizedMovementType(movement);

    if (note.includes("sale") || note.includes("invoice")) return "Sale / Billing";
    if (type === "IN") return "Stock Added";
    if (type === "OUT") return "Stock Reduced";

    return "Stock Movement";
  };

  const getMovementBadgeClass = (movement) => {
    const type = getNormalizedMovementType(movement);

    if (type === "IN") return "badge text-bg-success";
    if (type === "OUT") return "badge text-bg-danger";

    return "badge text-bg-dark";
  };

  const getWeekRange = (weekNumber) => {
    const week = Number(weekNumber);

    if (week === 1) return { start: 1, end: 7 };
    if (week === 2) return { start: 8, end: 14 };
    if (week === 3) return { start: 15, end: 21 };
    if (week === 4) return { start: 22, end: 28 };

    return { start: 29, end: 31 };
  };

  const isSameDay = (firstDate, secondDate) => {
    return (
      firstDate.getFullYear() === secondDate.getFullYear() &&
      firstDate.getMonth() === secondDate.getMonth() &&
      firstDate.getDate() === secondDate.getDate()
    );
  };

  // Stage 1: Load stock movement history
  const loadStockMovements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await stockMovementService.getAllStockMovements();

      const sortedMovements = normalizeMovementList(response.data).sort(
        (first, second) => {
          return new Date(getMovementDate(second)) - new Date(getMovementDate(first));
        }
      );

      setMovements(sortedMovements);
      setSelectedMovement(sortedMovements[0] || null);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load stock movements.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStockMovements();
  }, []);

  const availableYears = useMemo(() => {
    const years = movements
      .map((movement) => new Date(getMovementDate(movement)))
      .filter((date) => !Number.isNaN(date.getTime()))
      .map((date) => date.getFullYear());

    const uniqueYears = [...new Set([...years, currentDate.getFullYear()])];

    return uniqueYears.sort((first, second) => second - first);
  }, [movements]);

  const productOptions = useMemo(() => {
    const productMap = new Map();

    movements.forEach((movement) => {
      const key = getProductKey(movement);

      if (!productMap.has(key)) {
        productMap.set(key, {
          key,
          name: getProductName(movement),
          sku: getProductSku(movement),
        });
      }
    });

    return [...productMap.values()].sort((first, second) =>
      (first.name || "").localeCompare(second.name || "")
    );
  }, [movements]);

  // Stage 2: Filter movements
  const filteredMovements = useMemo(() => {
    return movements.filter((movement) => {
      const movementDate = new Date(getMovementDate(movement));

      if (Number.isNaN(movementDate.getTime())) {
        return false;
      }

      let periodMatched = true;

      if (filterType === "TODAY") {
        periodMatched = isSameDay(movementDate, currentDate);
      }

      if (filterType === "YEAR") {
        periodMatched = movementDate.getFullYear() === Number(selectedYear);
      }

      if (filterType === "MONTH") {
        periodMatched =
          movementDate.getFullYear() === Number(selectedYear) &&
          movementDate.getMonth() + 1 === Number(selectedMonth);
      }

      if (filterType === "WEEK") {
        const weekRange = getWeekRange(selectedWeek);

        periodMatched =
          movementDate.getFullYear() === Number(selectedYear) &&
          movementDate.getMonth() + 1 === Number(selectedMonth) &&
          movementDate.getDate() >= weekRange.start &&
          movementDate.getDate() <= weekRange.end;
      }

      if (filterType === "DAY") {
        const selected = new Date(selectedDate);
        periodMatched =
          !Number.isNaN(selected.getTime()) && isSameDay(movementDate, selected);
      }

      const normalizedType = getNormalizedMovementType(movement);
      const typeMatched =
        movementTypeFilter === "ALL" || normalizedType === movementTypeFilter;

      const productMatched =
        selectedProductKey === "ALL" || getProductKey(movement) === selectedProductKey;

      const keyword = searchKeyword.toLowerCase().trim();

      if (keyword === "") {
        return periodMatched && typeMatched && productMatched;
      }

      const searchText = [
        getProductName(movement),
        getProductSku(movement),
        getProductCategory(movement),
        getProductSupplier(movement),
        getRawMovementType(movement),
        getNormalizedMovementType(movement),
        getMovementQuantity(movement),
        getMovementNote(movement),
        getMovementSource(movement),
      ]
        .join(" ")
        .toLowerCase();

      return (
        periodMatched &&
        typeMatched &&
        productMatched &&
        searchText.includes(keyword)
      );
    });
  }, [
    movements,
    filterType,
    selectedYear,
    selectedMonth,
    selectedWeek,
    selectedDate,
    movementTypeFilter,
    selectedProductKey,
    searchKeyword,
  ]);

  const selectedMovementInFilter = filteredMovements.some(
    (movement) => getMovementId(movement) === getMovementId(selectedMovement)
  );

  const movementToShow =
    selectedMovement && selectedMovementInFilter
      ? selectedMovement
      : filteredMovements[0] || null;

  // Stage 3: Calculate movement summary
  const summary = useMemo(() => {
    let totalInQuantity = 0;
    let totalOutQuantity = 0;

    filteredMovements.forEach((movement) => {
      const type = getNormalizedMovementType(movement);
      const quantity = Math.abs(getMovementQuantity(movement));

      if (type === "IN") {
        totalInQuantity += quantity;
      }

      if (type === "OUT") {
        totalOutQuantity += quantity;
      }
    });

    return {
      totalMovements: filteredMovements.length,
      totalInQuantity,
      totalOutQuantity,
      netQuantity: totalInQuantity - totalOutQuantity,
    };
  }, [filteredMovements]);

  const getSelectedPeriodLabel = () => {
    if (filterType === "ALL") return "All movements";
    if (filterType === "TODAY") return "Today";
    if (filterType === "YEAR") return selectedYear;

    if (filterType === "MONTH") {
      const month = monthNames.find((item) => item.value === selectedMonth);
      return `${month?.label || ""} ${selectedYear}`;
    }

    if (filterType === "WEEK") {
      const month = monthNames.find((item) => item.value === selectedMonth);
      const weekRange = getWeekRange(selectedWeek);

      return `Week ${selectedWeek} (${weekRange.start}-${weekRange.end}) ${month?.label || ""} ${selectedYear}`;
    }

    if (filterType === "DAY") return selectedDate;

    return "Selected period";
  };

  const clearFilters = () => {
    setFilterType("ALL");
    setSelectedYear(String(currentDate.getFullYear()));
    setSelectedMonth(String(currentDate.getMonth() + 1));
    setSelectedWeek("1");
    setSelectedDate(formatDateForInput(currentDate));
    setMovementTypeFilter("ALL");
    setSelectedProductKey("ALL");
    setSearchKeyword("");
    setSelectedMovement(movements[0] || null);
  };

  const summaryCards = [
    {
      label: "Movements",
      value: summary.totalMovements,
      icon: "bi-arrow-left-right",
      className: "text-primary",
    },
    {
      label: "Stock IN",
      value: summary.totalInQuantity,
      icon: "bi-arrow-down-circle",
      className: "text-success",
    },
    {
      label: "Stock OUT",
      value: summary.totalOutQuantity,
      icon: "bi-arrow-up-circle",
      className: "text-danger",
    },
    {
      label: "Net Qty",
      value: summary.netQuantity,
      icon: "bi-calculator",
      className: summary.netQuantity >= 0 ? "text-dark" : "text-danger",
    },
  ];

  const renderPeriodControls = () => {
    return (
      <div className="stock-pro-filter-grid">
        {(filterType === "YEAR" ||
          filterType === "MONTH" ||
          filterType === "WEEK") && (
          <div>
            <label className="form-label">Year</label>
            <select
              className="form-select"
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        )}

        {(filterType === "MONTH" || filterType === "WEEK") && (
          <div>
            <label className="form-label">Month</label>
            <select
              className="form-select"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              {monthNames.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {filterType === "WEEK" && (
          <div>
            <label className="form-label">Week</label>
            <select
              className="form-select"
              value={selectedWeek}
              onChange={(event) => setSelectedWeek(event.target.value)}
            >
              <option value="1">Week 1: 1 - 7</option>
              <option value="2">Week 2: 8 - 14</option>
              <option value="3">Week 3: 15 - 21</option>
              <option value="4">Week 4: 22 - 28</option>
              <option value="5">Week 5: 29 - End</option>
            </select>
          </div>
        )}

        {filterType === "DAY" && (
          <div>
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>
        )}

        <div>
          <label className="form-label">Movement Type</label>
          <select
            className="form-select"
            value={movementTypeFilter}
            onChange={(event) => setMovementTypeFilter(event.target.value)}
          >
            <option value="ALL">All Types</option>
            <option value="IN">Stock IN</option>
            <option value="OUT">Stock OUT</option>
          </select>
        </div>

        <div>
          <label className="form-label">Product</label>
          <select
            className="form-select"
            value={selectedProductKey}
            onChange={(event) => setSelectedProductKey(event.target.value)}
          >
            <option value="ALL">All Products</option>

            {productOptions.map((product) => (
              <option key={product.key} value={product.key}>
                {product.name} - {product.sku}
              </option>
            ))}
          </select>
        </div>

        <div className="stock-pro-search-field">
          <label className="form-label">Search Movement</label>
          <input
            type="text"
            className="form-control"
            placeholder="Product, SKU, category, supplier, note, or quantity"
            value={searchKeyword}
            onChange={(event) => setSearchKeyword(event.target.value)}
          />
        </div>
      </div>
    );
  };

  const renderMovementList = () => {
    if (filteredMovements.length === 0) {
      return (
        <div className="stock-pro-empty-state">
          <i className="bi bi-arrow-left-right"></i>
          <p className="mb-0">No stock movements found for this filter.</p>
        </div>
      );
    }

    return (
      <div className="stock-pro-list">
        {filteredMovements.map((movement, index) => {
          const movementId = getMovementId(movement) ?? index;
          const isActive = getMovementId(movementToShow) === getMovementId(movement);
          const movementType = getNormalizedMovementType(movement);

          return (
            <button
              type="button"
              key={movementId}
              className={
                isActive
                  ? "stock-pro-list-item stock-pro-list-item-active"
                  : "stock-pro-list-item"
              }
              onClick={() => setSelectedMovement(movement)}
            >
              <div className="stock-pro-list-main">
                <div>
                  <strong>{getProductName(movement)}</strong>
                  <span>SKU: {getProductSku(movement)}</span>
                </div>

                <div className="stock-pro-list-qty">
                  <span className={getMovementBadgeClass(movement)}>
                    {movementType}
                  </span>
                  <strong>Qty {Math.abs(getMovementQuantity(movement))}</strong>
                </div>
              </div>

              <div className="stock-pro-list-meta">
                <span>
                  <i className="bi bi-calendar3 me-1"></i>
                  {formatShortDate(getMovementDate(movement))}
                </span>

                <span>
                  <i className="bi bi-tag me-1"></i>
                  {getProductCategory(movement)}
                </span>

                <span>
                  <i className="bi bi-info-circle me-1"></i>
                  {getMovementSource(movement)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const renderMovementDetails = () => {
    if (!movementToShow) {
      return (
        <div className="stock-pro-empty-state">
          <i className="bi bi-file-earmark-text"></i>
          <p className="mb-0">Select a stock movement to view details.</p>
        </div>
      );
    }

    return (
      <div className="stock-pro-detail">
        <div className="stock-pro-detail-header">
          <div>
            <h5 className="mb-1">{getProductName(movementToShow)}</h5>
            <p className="text-muted mb-0">
              {formatDateTime(getMovementDate(movementToShow))}
            </p>
          </div>

          <span className={getMovementBadgeClass(movementToShow)}>
            {getNormalizedMovementType(movementToShow)}
          </span>
        </div>

        <div className="stock-pro-detail-quantity">
          <span>Quantity Change</span>
          <strong>{Math.abs(getMovementQuantity(movementToShow))}</strong>
        </div>

        <div className="stock-pro-detail-meta">
          <div>
            <span>SKU</span>
            <strong>{getProductSku(movementToShow)}</strong>
          </div>

          <div>
            <span>Category</span>
            <strong>{getProductCategory(movementToShow)}</strong>
          </div>

          <div>
            <span>Supplier</span>
            <strong>{getProductSupplier(movementToShow)}</strong>
          </div>

          <div>
            <span>Source</span>
            <strong>{getMovementSource(movementToShow)}</strong>
          </div>

          <div>
            <span>Movement ID</span>
            <strong>{getMovementId(movementToShow) || "-"}</strong>
          </div>
        </div>

        <div className="stock-pro-note-box">
          <span>Note / Reason</span>
          <strong>{getMovementNote(movementToShow)}</strong>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="mb-0 text-muted">Loading stock movements...</p>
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
            onClick={loadStockMovements}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stock-pro-page">
      {/* Stage 4: Compact stock movement summary */}
      <div className="stock-pro-summary-grid mb-3">
        {summaryCards.map((card) => (
          <div className="stock-pro-summary-card" key={card.label}>
            <div>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </div>

            <i className={`bi ${card.icon} ${card.className}`}></i>
          </div>
        ))}
      </div>

      {/* Stage 5: Compact movement filters */}
      <div className="card border-0 shadow-sm mb-3 stock-pro-filter-card">
        <div className="card-body">
          <div className="stock-pro-filter-header">
            <div>
              <h5 className="mb-1">Movement Filters</h5>
              <p className="text-muted mb-0">{getSelectedPeriodLabel()}</p>
            </div>

            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={loadStockMovements}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>

          <div className="stock-pro-filter-actions">
            {["ALL", "TODAY", "YEAR", "MONTH", "WEEK", "DAY"].map((type) => (
              <button
                key={type}
                type="button"
                className={
                  filterType === type
                    ? "btn btn-primary btn-sm"
                    : "btn btn-outline-primary btn-sm"
                }
                onClick={() => setFilterType(type)}
              >
                {type === "ALL"
                  ? "All"
                  : type === "TODAY"
                  ? "Today"
                  : type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}

            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={clearFilters}
            >
              Clear
            </button>
          </div>

          {renderPeriodControls()}
        </div>
      </div>

      {/* Stage 6: Compact list and detail layout */}
      <div className="stock-pro-layout">
        <div className="card border-0 shadow-sm stock-pro-list-panel">
          <div className="card-body">
            <div className="stock-pro-section-title">
              <div>
                <h5 className="mb-1">Movement History</h5>
                <p className="text-muted mb-0">
                  {filteredMovements.length} of {movements.length} movements
                </p>
              </div>
            </div>

            {renderMovementList()}
          </div>
        </div>

        <div className="card border-0 shadow-sm stock-pro-detail-panel">
          <div className="card-body">{renderMovementDetails()}</div>
        </div>
      </div>
    </div>
  );
}

export default StockMovementPage;