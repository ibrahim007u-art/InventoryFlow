import { useState } from "react";

function QuantityCounter() {
  const [quantity, setQuantity] = useState(1);

  const increaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body text-center">
        <h5 className="mb-3">Sales Cart Quantity Example</h5>

        <div className="d-flex justify-content-center align-items-center gap-3">
          <button className="btn btn-danger" onClick={decreaseQuantity}>
            <i className="bi bi-dash-lg"></i>
          </button>

          <span className="fs-3 fw-bold">{quantity}</span>

          <button className="btn btn-success" onClick={increaseQuantity}>
            <i className="bi bi-plus-lg"></i>
          </button>
        </div>

        <p className="text-muted mt-3 mb-0">
          This quantity is controlled using useState.
        </p>
      </div>
    </div>
  );
}

export default QuantityCounter;