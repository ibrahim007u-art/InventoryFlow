import { useEffect, useMemo, useState } from "react";
import inventoryService from "../../services/inventoryService";
import productService from "../../services/productService";
import salesService from "../../services/salesService";
import stockMovementService from "../../services/stockMovementService";

function ReportPage() {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();

  const [activeReport, setActiveReport] = useState("LOW_STOCK");

  const [lowStockItems, setLowStockItems] = useState([]);
  const [outOfStockItems, setOutOfStockItems] = useState([]);
  const [inventoryValueItems, setInventoryValueItems] = useState([]);
  const [inventoryValueTotal, setInventoryValueTotal] = useState(0);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);

  const [filterType, setFilterType] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedMonth, setSelectedMonth] = useState(String(currentDate.getMonth() + 1));
  const [selectedWeek, setSelectedWeek] = useState("1");
  const [selectedDate, setSelectedDate] = useState(formatDateForInput(currentDate));

  const [searchKeyword, setSearchKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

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

  const reportTabs = [
    {
      key: "LOW_STOCK",
      label: "Low Stock",
      shortLabel: "Low",
      icon: "bi-exclamation-triangle",
      description: "Products near minimum stock",
    },
    {
      key: "OUT_OF_STOCK",
      label: "Out Of Stock",
      shortLabel: "Out",
      icon: "bi-x-octagon",
      description: "Products with zero stock",
    },
    {
      key: "INVENTORY_VALUE",
      label: "Inventory Value",
      shortLabel: "Value",
      icon: "bi-cash-stack",
      description: "Current stock value",
    },
    {
      key: "SALES_SUMMARY",
      label: "Sales Summary",
      shortLabel: "Sales",
      icon: "bi-receipt",
      description: "Invoices by period",
    },
    {
      key: "STOCK_SUMMARY",
      label: "Stock Movement",
      shortLabel: "Stock",
      icon: "bi-arrow-left-right",
      description: "Stock IN and OUT",
    },
  ];

  function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const normalizeList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.reportItems)) return data.reportItems;
    if (Array.isArray(data?.products)) return data.products;
    if (Array.isArray(data?.inventories)) return data.inventories;

    return [];
  };

  const normalizeText = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase();
  };

  const normalizeCompactText = (value) => {
    return String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return "₹0.00";
    }

    return `₹${Number(price).toFixed(2)}`;
  };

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

  const getTextValue = (value, fallback = "-") => {
    if (value === null || value === undefined || value === "") {
      return fallback;
    }

    if (typeof value === "object") {
      return (
        value.name ||
        value.productName ||
        value.categoryName ||
        value.supplierName ||
        fallback
      );
    }

    return value;
  };

  const getCandidateProductValues = (item) => {
    const directProduct = item?.product || item?.inventory?.product || {};

    return {
      ids: [
        directProduct?.id,
        directProduct?.productId,
        item?.productId,
        item?.id,
      ].filter(Boolean),
      skus: [
        directProduct?.sku,
        item?.sku,
        item?.productSku,
        item?.productCode,
      ].filter(Boolean),
      names: [
        directProduct?.name,
        directProduct?.productName,
        item?.productName,
        item?.name,
      ].filter(Boolean),
    };
  };

  const isProductMatched = (sourceProduct, item) => {
    if (!sourceProduct) {
      return false;
    }

    const candidates = getCandidateProductValues(item);

    const idMatched = candidates.ids.some(
      (id) => String(id) === String(sourceProduct?.id || sourceProduct?.productId)
    );

    const skuMatched = candidates.skus.some(
      (sku) => normalizeText(sku) === normalizeText(sourceProduct?.sku)
    );

    const nameMatched = candidates.names.some(
      (name) =>
        normalizeText(name) ===
        normalizeText(sourceProduct?.name || sourceProduct?.productName)
    );

    return idMatched || skuMatched || nameMatched;
  };

  const findMatchingInventoryProduct = (item) => {
    const matchedInventory = inventoryItems.find((inventoryItem) => {
      return isProductMatched(inventoryItem?.product, item);
    });

    return matchedInventory?.product || null;
  };

  const findMatchingProduct = (item) => {
    const matchedProduct = products.find((product) => {
      return isProductMatched(product, item);
    });

    return matchedProduct || null;
  };

  const getProduct = (item) => {
    const directProduct = item?.product || item?.inventory?.product || {};
    const inventoryProduct = findMatchingInventoryProduct(item) || {};
    const productListProduct = findMatchingProduct(item) || {};

    return {
      id:
        directProduct?.id ??
        productListProduct?.id ??
        inventoryProduct?.id ??
        item?.productId,
      name:
        directProduct?.name ??
        directProduct?.productName ??
        productListProduct?.name ??
        inventoryProduct?.name ??
        item?.productName ??
        item?.name,
      sku:
        directProduct?.sku ??
        productListProduct?.sku ??
        inventoryProduct?.sku ??
        item?.sku ??
        item?.productSku,
      price:
        item?.price ??
        item?.unitPrice ??
        item?.sellingPrice ??
        directProduct?.price ??
        productListProduct?.price ??
        inventoryProduct?.price,
      minimumStock:
        directProduct?.minimumStock ??
        productListProduct?.minimumStock ??
        inventoryProduct?.minimumStock ??
        item?.minimumStock ??
        item?.minStock,
      category:
        directProduct?.category ??
        productListProduct?.category ??
        inventoryProduct?.category ??
        item?.category,
      categoryName:
        directProduct?.categoryName ??
        productListProduct?.categoryName ??
        inventoryProduct?.categoryName ??
        item?.categoryName,
      supplier:
        directProduct?.supplier ??
        productListProduct?.supplier ??
        inventoryProduct?.supplier ??
        item?.supplier,
      supplierName:
        directProduct?.supplierName ??
        productListProduct?.supplierName ??
        inventoryProduct?.supplierName ??
        item?.supplierName,
    };
  };

  const getProductId = (item) => {
    const product = getProduct(item);

    return product?.id || item?.productId || "-";
  };

  const getProductName = (item) => {
    const product = getProduct(item);

    return getTextValue(product?.name || item?.productName || item?.name, "Unknown Product");
  };

  const getProductSku = (item) => {
    const product = getProduct(item);

    return getTextValue(product?.sku || item?.sku || item?.productSku, "-");
  };

  const getProductCategory = (item) => {
    const product = getProduct(item);

    return getTextValue(
      product?.category?.name ||
        product?.categoryName ||
        product?.category ||
        item?.category?.name ||
        item?.categoryName ||
        item?.category,
      "-"
    );
  };

  const getProductSupplier = (item) => {
    const product = getProduct(item);

    return getTextValue(
      product?.supplier?.name ||
        product?.supplierName ||
        product?.supplier ||
        item?.supplier?.name ||
        item?.supplierName ||
        item?.supplier,
      "-"
    );
  };

  const getProductPrice = (item) => {
    const product = getProduct(item);

    return Number(
      item?.unitPrice ??
        item?.price ??
        item?.sellingPrice ??
        item?.productPrice ??
        product?.price ??
        0
    );
  };

  const getInventoryQuantity = (item) => {
    const matchedInventory = inventoryItems.find((inventoryItem) => {
      return isProductMatched(inventoryItem?.product, item);
    });

    return Number(
      item?.quantity ??
        item?.currentQuantity ??
        item?.stockQuantity ??
        item?.availableStock ??
        item?.stock ??
        item?.inventory?.quantity ??
        matchedInventory?.quantity ??
        0
    );
  };

  const getMinimumStock = (item) => {
    const product = getProduct(item);

    return Number(
      item?.minimumStock ??
        item?.minStock ??
        product?.minimumStock ??
        0
    );
  };

  const getInventoryItemValue = (item) => {
    const directValue = Number(
      item?.totalValue ??
        item?.inventoryValue ??
        item?.stockValue ??
        item?.value ??
        item?.totalAmount ??
        item?.lineTotal ??
        0
    );

    const calculatedValue = getProductPrice(item) * getInventoryQuantity(item);

    if (directValue > 0) {
      return directValue;
    }

    if (calculatedValue > 0) {
      return calculatedValue;
    }

    return 0;
  };

  const getInventoryValueTotalFromResponse = (data, items) => {
    const directTotal = Number(
      data?.totalInventoryValue ??
        data?.inventoryValue ??
        data?.totalValue ??
        data?.grandTotal ??
        data?.value ??
        0
    );

    if (directTotal > 0) {
      return directTotal;
    }

    return items.reduce((total, item) => total + getInventoryItemValue(item), 0);
  };

  const getInvoiceId = (invoice) => {
    return invoice?.invoiceId ?? invoice?.id ?? invoice?.saleId;
  };

  const getInvoiceNumber = (invoice) => {
    const invoiceId = getInvoiceId(invoice);
    return invoice?.invoiceNumber || invoice?.invoiceNo || `INV-${invoiceId || ""}`;
  };

  const getCustomerName = (invoice) => {
    return invoice?.customerName || invoice?.customer || "Walk-in Customer";
  };

  const getInvoiceDate = (invoice) => {
    return invoice?.createdAt || invoice?.invoiceDate || invoice?.saleDate || invoice?.date;
  };

  const getInvoiceItems = (invoice) => {
    if (Array.isArray(invoice?.items)) return invoice.items;
    if (Array.isArray(invoice?.saleItems)) return invoice.saleItems;
    if (Array.isArray(invoice?.invoiceItems)) return invoice.invoiceItems;

    return [];
  };

  const getInvoiceTotal = (invoice) => {
    return Number(invoice?.totalAmount ?? invoice?.grandTotal ?? invoice?.amount ?? 0);
  };

  const getItemProductName = (item) => {
    return (
      item?.productName ||
      item?.name ||
      item?.itemName ||
      item?.product?.name ||
      "-"
    );
  };

  const getItemSku = (item) => {
    return item?.sku || item?.productSku || item?.product?.sku || "-";
  };

  const getItemQuantity = (item) => {
    return Number(item?.quantity ?? item?.qty ?? item?.saleQuantity ?? 0);
  };

  const getItemUnitPrice = (item) => {
    return Number(
      item?.unitPrice ??
        item?.price ??
        item?.sellingPrice ??
        item?.productPrice ??
        item?.product?.price ??
        0
    );
  };

  const getItemLineTotal = (item) => {
    return Number(
      item?.lineTotal ??
        item?.totalPrice ??
        item?.totalAmount ??
        item?.amount ??
        getItemQuantity(item) * getItemUnitPrice(item)
    );
  };

  const getInvoiceTotalQuantity = (invoice) => {
    return getInvoiceItems(invoice).reduce(
      (total, item) => total + getItemQuantity(item),
      0
    );
  };

  const getMovementId = (movement) => {
    return movement?.id ?? movement?.movementId ?? movement?.stockMovementId;
  };

  const getMovementProduct = (movement) => {
    return (
      movement?.product || {
        id: movement?.productId,
        name: movement?.productName,
        sku: movement?.sku,
      }
    );
  };

  const getMovementProductName = (movement) => {
    const product = getMovementProduct(movement);
    return product?.name || movement?.productName || "Unknown Product";
  };

  const getMovementProductSku = (movement) => {
    const product = getMovementProduct(movement);
    return product?.sku || movement?.sku || "-";
  };

  const getMovementTypeRaw = (movement) => {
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

  const getMovementType = (movement) => {
    const rawType = getMovementTypeRaw(movement);
    const quantity = getMovementQuantity(movement);

    if (rawType.includes("ADD") || rawType.includes("IN")) return "IN";
    if (rawType.includes("REMOVE") || rawType.includes("OUT") || rawType.includes("SALE")) return "OUT";
    if (quantity > 0) return "IN";
    if (quantity < 0) return "OUT";

    return rawType || "UNKNOWN";
  };

  const getMovementDate = (movement) => {
    return movement?.movementDate || movement?.createdAt || movement?.updatedAt || movement?.date;
  };

  const getMovementNote = (movement) => {
    return movement?.note || movement?.reason || movement?.description || movement?.remarks || "-";
  };

  const getMovementBadgeClass = (movement) => {
    const type = getMovementType(movement);

    if (type === "IN") return "badge text-bg-success";
    if (type === "OUT") return "badge text-bg-danger";

    return "badge text-bg-dark";
  };

  const buildSearchText = (values) => {
    return values
      .flat(Infinity)
      .filter((value) => value !== null && value !== undefined)
      .join(" ")
      .toLowerCase();
  };

  const isSearchMatched = (searchText, keyword) => {
    const normalSearchText = normalizeText(searchText);
    const compactSearchText = normalizeCompactText(searchText);

    const tokens = normalizeText(keyword)
      .split(/\s+/)
      .filter(Boolean);

    return tokens.every((token) => {
      return (
        normalSearchText.includes(token) ||
        compactSearchText.includes(normalizeCompactText(token))
      );
    });
  };

  const getInvoiceSearchText = (invoice) => {
    const invoiceItems = getInvoiceItems(invoice);

    const itemSearchValues = invoiceItems.map((item) => [
      getItemProductName(item),
      getItemSku(item),
      getItemQuantity(item),
      getItemUnitPrice(item),
      getItemLineTotal(item),
      formatPrice(getItemUnitPrice(item)),
      formatPrice(getItemLineTotal(item)),
    ]);

    return buildSearchText([
      getInvoiceId(invoice),
      getInvoiceNumber(invoice),
      normalizeCompactText(getInvoiceNumber(invoice)),
      getCustomerName(invoice),
      getInvoiceDate(invoice),
      formatDateTime(getInvoiceDate(invoice)),
      getInvoiceTotal(invoice),
      formatPrice(getInvoiceTotal(invoice)),
      invoiceItems.length,
      itemSearchValues,
    ]);
  };

  const getMovementSearchText = (movement) => {
    return buildSearchText([
      getMovementId(movement),
      getMovementProductName(movement),
      getMovementProductSku(movement),
      getMovementType(movement),
      getMovementQuantity(movement),
      Math.abs(getMovementQuantity(movement)),
      getMovementNote(movement),
      getMovementDate(movement),
      formatDateTime(getMovementDate(movement)),
    ]);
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

  const isTimeBasedReport =
    activeReport === "SALES_SUMMARY" || activeReport === "STOCK_SUMMARY";

  // Stage 1: Load report data
  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");
      setWarning("");

      const [
        lowStockResult,
        outOfStockResult,
        inventoryValueResult,
        inventoryResult,
        productResult,
        salesResult,
        movementResult,
      ] = await Promise.allSettled([
        inventoryService.getLowStockReport(),
        inventoryService.getOutOfStockReport(),
        inventoryService.getInventoryValueReport(),
        inventoryService.getAllInventory(),
        productService.getAllProducts(),
        salesService.getAllSales(),
        stockMovementService.getAllStockMovements(),
      ]);

      if (lowStockResult.status === "fulfilled") {
        setLowStockItems(normalizeList(lowStockResult.value.data));
      }

      if (outOfStockResult.status === "fulfilled") {
        setOutOfStockItems(normalizeList(outOfStockResult.value.data));
      }

      if (inventoryValueResult.status === "fulfilled") {
        const items = normalizeList(inventoryValueResult.value.data);
        setInventoryValueItems(items);
        setInventoryValueTotal(
          getInventoryValueTotalFromResponse(inventoryValueResult.value.data, items)
        );
      }

      if (inventoryResult.status === "fulfilled") {
        setInventoryItems(normalizeList(inventoryResult.value.data));
      }

      if (productResult.status === "fulfilled") {
        setProducts(normalizeList(productResult.value.data));
      }

      if (salesResult.status === "fulfilled") {
        setSales(normalizeList(salesResult.value.data));
      }

      if (movementResult.status === "fulfilled") {
        setStockMovements(normalizeList(movementResult.value.data));
      }

      const failedCount = [
        lowStockResult,
        outOfStockResult,
        inventoryValueResult,
        inventoryResult,
        productResult,
        salesResult,
        movementResult,
      ].filter((result) => result.status === "rejected").length;

      if (failedCount === 7) {
        setError("Unable to load reports.");
      } else if (failedCount > 0) {
        setWarning("Some reports could not be loaded. Refresh after checking backend APIs.");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Unable to load reports.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const availableYears = useMemo(() => {
    const salesYears = sales
      .map((invoice) => new Date(getInvoiceDate(invoice)))
      .filter((date) => !Number.isNaN(date.getTime()))
      .map((date) => date.getFullYear());

    const movementYears = stockMovements
      .map((movement) => new Date(getMovementDate(movement)))
      .filter((date) => !Number.isNaN(date.getTime()))
      .map((date) => date.getFullYear());

    return [...new Set([...salesYears, ...movementYears, currentYear])].sort(
      (first, second) => second - first
    );
  }, [sales, stockMovements, currentYear]);

  const filterByPeriod = (dateValue) => {
    if (filterType === "ALL") {
      return true;
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return false;
    }

    if (filterType === "TODAY") return isSameDay(date, currentDate);
    if (filterType === "YEAR") return date.getFullYear() === Number(selectedYear);

    if (filterType === "MONTH") {
      return (
        date.getFullYear() === Number(selectedYear) &&
        date.getMonth() + 1 === Number(selectedMonth)
      );
    }

    if (filterType === "WEEK") {
      const weekRange = getWeekRange(selectedWeek);

      return (
        date.getFullYear() === Number(selectedYear) &&
        date.getMonth() + 1 === Number(selectedMonth) &&
        date.getDate() >= weekRange.start &&
        date.getDate() <= weekRange.end
      );
    }

    if (filterType === "DAY") {
      const selected = new Date(selectedDate);
      return !Number.isNaN(selected.getTime()) && isSameDay(date, selected);
    }

    return true;
  };

  // Stage 2: Filter sales report
  const filteredSales = useMemo(() => {
    const keyword = searchKeyword.trim();

    return sales
      .filter((invoice) => filterByPeriod(getInvoiceDate(invoice)))
      .filter((invoice) => {
        if (activeReport !== "SALES_SUMMARY" || keyword === "") {
          return true;
        }

        return isSearchMatched(getInvoiceSearchText(invoice), keyword);
      });
  }, [
    sales,
    activeReport,
    searchKeyword,
    filterType,
    selectedYear,
    selectedMonth,
    selectedWeek,
    selectedDate,
  ]);

  // Stage 3: Filter stock movement report
  const filteredMovements = useMemo(() => {
    const keyword = searchKeyword.trim();

    return stockMovements
      .filter((movement) => filterByPeriod(getMovementDate(movement)))
      .filter((movement) => {
        if (activeReport !== "STOCK_SUMMARY" || keyword === "") {
          return true;
        }

        return isSearchMatched(getMovementSearchText(movement), keyword);
      });
  }, [
    stockMovements,
    activeReport,
    searchKeyword,
    filterType,
    selectedYear,
    selectedMonth,
    selectedWeek,
    selectedDate,
  ]);

  // Stage 4: Filter inventory report
  const filteredInventoryReportItems = useMemo(() => {
    const keyword = searchKeyword.trim();

    let reportItems = [];

    if (activeReport === "LOW_STOCK") {
      reportItems = lowStockItems;
    }

    if (activeReport === "OUT_OF_STOCK") {
      reportItems = outOfStockItems;
    }

    if (activeReport === "INVENTORY_VALUE") {
      reportItems = inventoryValueItems;
    }

    if (keyword === "") {
      return reportItems;
    }

    return reportItems.filter((item) => {
      const searchText = buildSearchText([
        getProductId(item),
        getProductName(item),
        getProductSku(item),
        getProductCategory(item),
        getProductSupplier(item),
        getProductPrice(item),
        formatPrice(getProductPrice(item)),
        getInventoryQuantity(item),
        getMinimumStock(item),
        getInventoryItemValue(item),
        formatPrice(getInventoryItemValue(item)),
      ]);

      return isSearchMatched(searchText, keyword);
    });
  }, [
    activeReport,
    lowStockItems,
    outOfStockItems,
    inventoryValueItems,
    inventoryItems,
    products,
    searchKeyword,
  ]);

  // Stage 5: Calculate summaries
  const reportSummary = useMemo(() => {
    const totalSalesAmount = filteredSales.reduce(
      (total, invoice) => total + getInvoiceTotal(invoice),
      0
    );

    let stockInQuantity = 0;
    let stockOutQuantity = 0;

    filteredMovements.forEach((movement) => {
      const type = getMovementType(movement);
      const quantity = Math.abs(getMovementQuantity(movement));

      if (type === "IN") {
        stockInQuantity += quantity;
      }

      if (type === "OUT") {
        stockOutQuantity += quantity;
      }
    });

    const inventoryValueFromItems = inventoryValueItems.reduce(
      (total, item) => total + getInventoryItemValue(item),
      0
    );

    return {
      lowStockCount: lowStockItems.length,
      outOfStockCount: outOfStockItems.length,
      inventoryValue:
        inventoryValueTotal > 0 ? inventoryValueTotal : inventoryValueFromItems,
      salesCount: filteredSales.length,
      salesAmount: totalSalesAmount,
      averageBill:
        filteredSales.length === 0 ? 0 : totalSalesAmount / filteredSales.length,
      stockMovementCount: filteredMovements.length,
      stockInQuantity,
      stockOutQuantity,
      netStockQuantity: stockInQuantity - stockOutQuantity,
    };
  }, [
    lowStockItems,
    outOfStockItems,
    inventoryValueItems,
    inventoryValueTotal,
    filteredSales,
    filteredMovements,
  ]);

  const getSelectedPeriodLabel = () => {
    if (!isTimeBasedReport) return "Current Status";
    if (filterType === "ALL") return "All records";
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
    setSelectedYear(String(currentYear));
    setSelectedMonth(String(currentDate.getMonth() + 1));
    setSelectedWeek("1");
    setSelectedDate(formatDateForInput(currentDate));
    setSearchKeyword("");
  };

  const changeReport = (reportKey) => {
    setActiveReport(reportKey);
    setSearchKeyword("");
  };

  const getActiveReportDetails = () => {
    return reportTabs.find((report) => report.key === activeReport);
  };

  const renderStatusBadge = (item, reportType) => {
    if (reportType === "OUT_OF_STOCK") {
      return <span className="badge text-bg-danger">Out</span>;
    }

    if (reportType === "LOW_STOCK") {
      return <span className="badge text-bg-warning">Low</span>;
    }

    const quantity = getInventoryQuantity(item);
    const minimumStock = getMinimumStock(item);

    if (quantity === 0) {
      return <span className="badge text-bg-danger">Out</span>;
    }

    if (quantity <= minimumStock) {
      return <span className="badge text-bg-warning">Low</span>;
    }

    return <span className="badge text-bg-success">In</span>;
  };

  const summaryCards = [
    {
      label: "Low",
      value: reportSummary.lowStockCount,
      icon: "bi-exclamation-triangle",
      className: "text-warning",
    },
    {
      label: "Out",
      value: reportSummary.outOfStockCount,
      icon: "bi-x-octagon",
      className: "text-danger",
    },
    {
      label: "Value",
      value: formatPrice(reportSummary.inventoryValue),
      icon: "bi-cash-stack",
      className: "text-success",
    },
    {
      label: "Sales",
      value: formatPrice(reportSummary.salesAmount),
      icon: "bi-receipt",
      className: "text-primary",
    },
    {
      label: "Net",
      value: reportSummary.netStockQuantity,
      icon: "bi-arrow-left-right",
      className: reportSummary.netStockQuantity >= 0 ? "text-info" : "text-danger",
    },
  ];

  const renderFilterControls = () => {
    return (
      <div className="reports-pro-filter-grid">
        {isTimeBasedReport &&
          (filterType === "YEAR" ||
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

        {isTimeBasedReport && (filterType === "MONTH" || filterType === "WEEK") && (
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

        {isTimeBasedReport && filterType === "WEEK" && (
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

        {isTimeBasedReport && filterType === "DAY" && (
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

        <div className="reports-pro-search-field">
          <label className="form-label">Search Report</label>
          <input
            type="text"
            className="form-control"
            placeholder="Product, SKU, invoice, customer, amount, or quantity"
            value={searchKeyword}
            onChange={(event) => setSearchKeyword(event.target.value)}
          />
        </div>
      </div>
    );
  };

  const renderInventoryReport = () => {
    const isInventoryValueReport = activeReport === "INVENTORY_VALUE";

    if (filteredInventoryReportItems.length === 0) {
      return (
        <div className="reports-pro-empty-state">
          <i className="bi bi-clipboard-check"></i>
          <p className="mb-0">No records found for this report.</p>
        </div>
      );
    }

    return (
      <div className="reports-pro-card-grid">
        {filteredInventoryReportItems.map((item, index) => (
          <div
            className="reports-pro-data-card"
            key={`${getProductId(item)}-${getProductSku(item)}-${index}`}
          >
            <div className="reports-pro-data-header">
              <div>
                <h6 className="mb-1">{getProductName(item)}</h6>
                <span>SKU: {getProductSku(item)}</span>
              </div>

              {isInventoryValueReport ? (
                <span className="badge text-bg-success">Value</span>
              ) : (
                renderStatusBadge(item, activeReport)
              )}
            </div>

            <div className="reports-pro-compact-meta">
              <div>
                <span>Qty</span>
                <strong>{getInventoryQuantity(item)}</strong>
              </div>

              <div>
                <span>Min</span>
                <strong>{getMinimumStock(item)}</strong>
              </div>

              <div>
                <span>Price</span>
                <strong>{formatPrice(getProductPrice(item))}</strong>
              </div>

              <div>
                <span>Value</span>
                <strong>{formatPrice(getInventoryItemValue(item))}</strong>
              </div>
            </div>

            <div className="reports-pro-subline">
              <span>{getProductCategory(item)}</span>
              <span>{getProductSupplier(item)}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderSalesSummary = () => {
    if (filteredSales.length === 0) {
      return (
        <div className="reports-pro-empty-state">
          <i className="bi bi-receipt"></i>
          <p className="mb-0">No sales found for this period or search keyword.</p>
        </div>
      );
    }

    return (
      <div className="reports-pro-list">
        {filteredSales.map((invoice) => {
          const invoiceItems = getInvoiceItems(invoice);

          return (
            <div className="reports-pro-list-item" key={getInvoiceId(invoice)}>
              <div className="reports-pro-list-main">
                <div>
                  <strong>{getInvoiceNumber(invoice)}</strong>
                  <span>{getCustomerName(invoice)}</span>
                </div>

                <strong>{formatPrice(getInvoiceTotal(invoice))}</strong>
              </div>

              <div className="reports-pro-list-meta">
                <span>
                  <i className="bi bi-calendar3 me-1"></i>
                  {formatShortDate(getInvoiceDate(invoice))}
                </span>

                <span>
                  <i className="bi bi-box-seam me-1"></i>
                  {invoiceItems.length} items
                </span>

                <span>
                  <i className="bi bi-layers me-1"></i>
                  Qty {getInvoiceTotalQuantity(invoice)}
                </span>
              </div>

              <div className="reports-pro-subline">
                <span>
                  {invoiceItems.length === 0
                    ? "No item details"
                    : invoiceItems.map((item) => getItemProductName(item)).slice(0, 3).join(", ")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderStockSummary = () => {
    if (filteredMovements.length === 0) {
      return (
        <div className="reports-pro-empty-state">
          <i className="bi bi-arrow-left-right"></i>
          <p className="mb-0">No stock movements found for this period or search keyword.</p>
        </div>
      );
    }

    return (
      <div className="reports-pro-list">
        {filteredMovements.map((movement, index) => (
          <div
            className="reports-pro-list-item"
            key={`${getMovementId(movement)}-${index}`}
          >
            <div className="reports-pro-list-main">
              <div>
                <strong>{getMovementProductName(movement)}</strong>
                <span>SKU: {getMovementProductSku(movement)}</span>
              </div>

              <div className="reports-pro-list-type">
                <span className={getMovementBadgeClass(movement)}>
                  {getMovementType(movement)}
                </span>
                <strong>Qty {Math.abs(getMovementQuantity(movement))}</strong>
              </div>
            </div>

            <div className="reports-pro-list-meta">
              <span>
                <i className="bi bi-calendar3 me-1"></i>
                {formatShortDate(getMovementDate(movement))}
              </span>

              <span>
                <i className="bi bi-info-circle me-1"></i>
                {getMovementNote(movement)}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Stage 6: Render selected report details
  const renderActiveReport = () => {
    if (
      activeReport === "LOW_STOCK" ||
      activeReport === "OUT_OF_STOCK" ||
      activeReport === "INVENTORY_VALUE"
    ) {
      return renderInventoryReport();
    }

    if (activeReport === "SALES_SUMMARY") {
      return renderSalesSummary();
    }

    if (activeReport === "STOCK_SUMMARY") {
      return renderStockSummary();
    }

    return null;
  };

  if (loading) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="mb-0 text-muted">Loading reports...</p>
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
            onClick={loadReports}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-pro-page">
      {warning && (
        <div className="alert alert-warning" role="alert">
          {warning}
        </div>
      )}

      {/* Stage 7: Compact report summary */}
      <div className="reports-pro-summary-grid mb-3">
        {summaryCards.map((card) => (
          <div className="reports-pro-summary-card" key={card.label}>
            <div>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </div>

            <i className={`bi ${card.icon} ${card.className}`}></i>
          </div>
        ))}
      </div>

      {/* Stage 8: Compact report tabs */}
      <div className="card border-0 shadow-sm mb-3 reports-pro-tabs-card">
        <div className="card-body">
          <div className="reports-pro-tabs">
            {reportTabs.map((report) => (
              <button
                type="button"
                key={report.key}
                className={
                  activeReport === report.key
                    ? "reports-pro-tab reports-pro-tab-active"
                    : "reports-pro-tab"
                }
                onClick={() => changeReport(report.key)}
              >
                <i className={`bi ${report.icon}`}></i>

                <span>
                  <strong>{report.shortLabel}</strong>
                  <small>{report.description}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stage 9: Compact filters */}
      <div className="card border-0 shadow-sm mb-3 reports-pro-filter-card">
        <div className="card-body">
          <div className="reports-pro-filter-header">
            <div>
              <h5 className="mb-1">{getActiveReportDetails()?.label}</h5>
              <p className="text-muted mb-0">
                {getActiveReportDetails()?.description} • {getSelectedPeriodLabel()}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={loadReports}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>

          {isTimeBasedReport && (
            <div className="reports-pro-filter-actions">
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
          )}

          {renderFilterControls()}
        </div>
      </div>

      {/* Stage 10: Active report output */}
      <div className="card border-0 shadow-sm reports-pro-output-card">
        <div className="card-body">
          <div className="reports-pro-section-title">
            <div>
              <h5 className="mb-1">{getActiveReportDetails()?.label} Report</h5>
              <p className="text-muted mb-0">
                {activeReport === "SALES_SUMMARY"
                  ? `${filteredSales.length} invoices`
                  : activeReport === "STOCK_SUMMARY"
                  ? `${filteredMovements.length} movements`
                  : `${filteredInventoryReportItems.length} records`}
              </p>
            </div>
          </div>

          {renderActiveReport()}
        </div>
      </div>
    </div>
  );
}

export default ReportPage;