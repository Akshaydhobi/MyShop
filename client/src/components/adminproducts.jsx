
import { useEffect, useMemo, useState } from "react";
import "./adminproducts.css";

const API_URL = "https://myshop-api-axo5.onrender.com/api/products";

function AdminProducts({ token }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
    image: ""
  };

  const [formData, setFormData] = useState(emptyForm);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products.");
      }

      setProducts(
        Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => [
    "All",
    ...new Set(products.map(p => p.category).filter(Boolean))
  ], [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.description?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(previous => ({ ...previous, [name]: value }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name || "",
      price: product.price ?? "",
      description: product.description || "",
      category: product.category || "",
      stock: product.stock ?? 0,
      image: product.image || ""
    });

    setEditingId(product._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      name: formData.name.trim(),
      price: Number(formData.price),
      description: formData.description.trim(),
      category: formData.category.trim(),
      stock: Number(formData.stock),
      image: formData.image.trim()
    };

    if (
      !payload.name ||
      formData.price === "" ||
      !Number.isFinite(payload.price) ||
      payload.price < 0 ||
      formData.stock === "" ||
      !Number.isInteger(payload.stock) ||
      payload.stock < 0
    ) {
      setError("Enter a valid product name, price and stock.");
      return;
    }

    if (payload.image && !/^https?:\/\/\S+$/i.test(payload.image)) {
      setError("Enter a valid image URL.");
      return;
    }

    try {
      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product operation failed.");
      }

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setProducts(previous => previous.filter(p => p._id !== id));
      setMessage("Product deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="admin-products-loading">Loading products...</div>;
  }

  return (
    <section className="admin-products">
      <div className="admin-products-heading">
        <div>
          <h2>Products</h2>
          <p>Manage your store products and inventory.</p>
        </div>

        <button
          className="admin-add-product"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError("");
            setMessage("");
          }}
        >
          + Add Product
        </button>
      </div>

      {error && <div className="admin-product-error">{error}</div>}
      {message && <div className="admin-product-success">{message}</div>}

      {showForm && (
        <div className="admin-product-form-card">
          <div className="admin-product-form-heading">
            <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
            <button type="button" onClick={resetForm}>✕</button>
          </div>

          <form onSubmit={handleSubmit} className="admin-product-form">
            <div className="admin-product-form-grid">
              <label>
                Product Name *
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </label>

              <label>
                Price (₹) *
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Enter price"
                  required
                />
              </label>

              <label>
                Category
                <input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Enter category"
                />
              </label>

              <label>
                Stock Quantity *
                <input
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="Enter stock"
                  required
                />
              </label>

              <label className="admin-product-full">
                Image URL
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </label>

              <label className="admin-product-full">
                Description
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="3"
                />
              </label>
            </div>

            {formData.image && (
              <div className="admin-product-preview">
                <span>Image Preview</span>
                <img
                  src={formData.image}
                  alt="Product preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <div className="admin-product-form-actions">
              <button type="submit" className="admin-save-product">
                {editingId ? "Update Product" : "Save Product"}
              </button>

              <button
                type="button"
                className="admin-cancel-product"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-product-summary">
        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Low Stock</span>
          <strong>
            {products.filter(p => Number(p.stock || 0) <= 5).length}
          </strong>
        </div>

        <div>
          <span>Out of Stock</span>
          <strong>
            {products.filter(p => Number(p.stock || 0) === 0).length}
          </strong>
        </div>
      </div>

      <div className="admin-product-toolbar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="admin-product-table-card">
        <div className="admin-product-table-heading">
          <h3>Product Inventory</h3>
          <span>{filteredProducts.length} products</span>
        </div>

        <div className="admin-product-table-wrapper">
          <table className="admin-product-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="admin-product-empty">
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-product-name">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            onError={e => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="admin-product-no-image">▣</div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category || "General"}</td>

                    <td>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`admin-stock ${
                          Number(product.stock || 0) === 0
                            ? "out"
                            : Number(product.stock || 0) <= 5
                              ? "low"
                              : "available"
                        }`}
                      >
                        {product.stock ?? 0}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          className="admin-edit-product"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-delete-product"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default AdminProducts;
