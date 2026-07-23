import { useState } from "react";

function CategoryFormDemo() {
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const handleSaveCategory = () => {
    if (categoryName.trim() === "") {
      setMessage("Category name is required.");
      return;
    }

    setMessage(
      `Category saved: ${categoryName} - ${description || "No description"}`
    );

    setCategoryName("");
    setDescription("");
  };

  const handleReset = () => {
    setCategoryName("");
    setDescription("");
    setMessage("");
  };

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body">
        <h5 className="text-center mb-3">Controlled Form Example</h5>

        <div className="mb-3 text-start">
          <label className="form-label">Category Name</label>
          <input
            type="text"
            className="form-control"
            placeholder="Enter category name"
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
          />
        </div>

        <div className="mb-3 text-start">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            placeholder="Enter category description"
            rows="3"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          ></textarea>
        </div>

        <div className="d-flex gap-2 justify-content-center">
          <button className="btn btn-primary" onClick={handleSaveCategory}>
            <i className="bi bi-save me-2"></i>
            Save Category
          </button>

          <button className="btn btn-secondary" onClick={handleReset}>
            Reset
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

export default CategoryFormDemo;