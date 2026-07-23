import { useState } from "react";

function ProductActionDemo() {
  const [productName, setProductName] = useState("");
  const [message, setMessage] = useState("");

  const handleProductNameChange = (event) => {
    setProductName(event.target.value);
  };

  const handleSaveProduct = () => {
    if (productName.trim() === "") {
      setMessage("Please enter a product name.");
      return;
    }

    setMessage(`${productName} saved successfully.`);
  };

  const handleClear = () => {
    setProductName("");
    setMessage("");
  };

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body">
        <h5 className="mb-3 text-center">Product Event Handling Example</h5>

        <div className="mb-3 text-start">
          <label className="form-label">Product Name</label>
          <input
            type="text"
            className="form-control"
            placeholder="Enter product name"
            value={productName}
            onChange={handleProductNameChange}
          />
        </div>

        <div className="d-flex gap-2 justify-content-center">
          <button className="btn btn-primary" onClick={handleSaveProduct}>
            <i className="bi bi-save me-2"></i>
            Save Product
          </button>

          <button className="btn btn-secondary" onClick={handleClear}>
            Clear
          </button>
        </div>

        {message && (
          <div className="alert alert-info mt-3 mb-0 text-center">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductActionDemo;