function ProductListDemo() {
  const products = [
    {
      id: 1,
      name: "Samsung Galaxy S25",
      sku: "SAM-001",
      category: "Mobiles",
      price: 95000,
    },
    {
      id: 2,
      name: "Samsung Charger",
      sku: "CHA-001",
      category: "Accessories",
      price: 1500,
    },
    {
      id: 3,
      name: "iPhone 16",
      sku: "IPH-016",
      category: "Mobiles",
      price: 85000,
    },
  ];

  return (
    <div className="card shadow-sm border-0 mt-4">
      <div className="card-body">
        <h5 className="text-center mb-3">Product List Rendering Example</h5>

        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category}</td>
                  <td>₹{product.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-muted text-center mt-3 mb-0">
          This table is generated from an array using map.
        </p>
      </div>
    </div>
  );
}

export default ProductListDemo;