
import { useEffect, useMemo, useState } from "react";
import "./product.css";
import Checkout from "./checkout";

const API_URL = "https://myshop-api-axo5.onrender.com/api/products";

function Product({
  token,
  isAdmin = false,
  onCartUpdate,
  showCartOnly = false
}) {
  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: "",
    image: ""
  });

  // Save cart and update navigation count
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));

    if (onCartUpdate) {
      onCartUpdate();
    }
  }, [cart, onCartUpdate]);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products");
      }

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : [];

      setProducts(productList);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Categories
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        products.map((product) => product.category).filter(Boolean)
      )
    ];
  }, [products]);

  // Search and category filter
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.description?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  // Form input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      description: "",
      category: "",
      stock: "",
      image: ""
    });

    setEditingId(null);
    setShowForm(false);
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token || !isAdmin) {
      setError("Only administrators can manage products.");
      return;
    }

    try {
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
        setError("Enter a valid name, price and stock quantity.");
        return;
      }

      if (
        payload.image &&
        !/^https?:\/\/\S+$/i.test(payload.image)
      ) {
        setError("Enter a valid image URL.");
        return;
      }

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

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
        throw new Error(data.message || "Product operation failed");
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

  // Edit product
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

  // Delete product
  const handleDelete = async (id) => {
    if (!isAdmin || !token) {
      setError("Only administrators can delete products.");
      return;
    }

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
        throw new Error(data.message || "Delete failed");
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== id)
      );

      setCart((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setMessage("Product deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Add to cart
  const addToCart = (product) => {
    if (product.stock <= 0) {
      setError("This product is out of stock.");
      return;
    }

    const existing = cart.find(
      (item) => item._id === product._id
    );

    if (existing && existing.quantity >= product.stock) {
      setError("You cannot add more than available stock.");
      return;
    }

    setCart((previous) => {
      const found = previous.find(
        (item) => item._id === product._id
      );

      if (found) {
        return previous.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previous,
        { ...product, quantity: 1 }
      ];
    });

    setMessage(`${product.name} added to cart!`);
    setError("");
  };

  // Change quantity
  const updateQuantity = (id, change) => {
    setCart((previous) =>
      previous
        .map((item) => {
          if (item._id !== id) return item;

          const product = products.find(
            (p) => p._id === id
          );

          const maxStock = product?.stock ?? item.stock ?? 0;
          const newQuantity = item.quantity + change;

          if (newQuantity > maxStock) return item;

          return {
            ...item,
            quantity: newQuantity
          };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove item
  const removeFromCart = (id) => {
    setCart((previous) =>
      previous.filter((item) => item._id !== id)
    );
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
  };

  // Cart totals
  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  if (loading) {
    return <div className="product-container">Loading products...</div>;
  }

  return (
    <div className="product-container">

      {error && <div className="product-error">{error}</div>}
      {message && <div className="product-message">{message}</div>}

      {/* Product listing: hidden on Cart page */}
      {!showCartOnly && (
        <>
          <div className="product-heading">
            <div>
              <h1>Our Products</h1>
              <p>Browse our latest products and find what you need.</p>
            </div>

            {isAdmin && (
              <button
                className="add-product-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                  setError("");
                  setMessage("");
                }}
              >
                + Add Product
              </button>
            )}
          </div>

          {/* Admin form */}
          {isAdmin && showForm && (
            <div className="product-form-container">
              <h2>{editingId ? "Update Product" : "Add New Product"}</h2>

              <form onSubmit={handleSubmit}>
                <input
                  name="name"
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />

                <textarea
                  name="description"
                  placeholder="Product Description"
                  value={formData.description}
                  onChange={handleChange}
                />

                <input
                  name="category"
                  placeholder="Category"
                  value={formData.category}
                  onChange={handleChange}
                />

                <input
                  type="number"
                  name="stock"
                  placeholder="Stock Quantity"
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                />

                <input
                  type="url"
                  name="image"
                  placeholder="Product Image URL"
                  value={formData.image}
                  onChange={handleChange}
                />

                {formData.image && (
                  <div className="image-preview">
                    <p>Image Preview:</p>
                    <img
                      src={formData.image}
                      alt="Product preview"
                      style={{
                        width: "150px",
                        height: "150px",
                        objectFit: "contain"
                      }}
                    />
                  </div>
                )}

                <div className="form-buttons">
                  <button type="submit" className="save-btn">
                    {editingId ? "Update Product" : "Add Product"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search and category */}
          <div className="product-filters">
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <h2>Available Products ({filteredProducts.length})</h2>

          {filteredProducts.length === 0 ? (
            <p className="empty-message">No products found.</p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <div className="product-card" key={product._id}>
                  <div className="product-image">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span>🛍️</span>
                    )}
                  </div>

                  <div className="product-details">
                    <h3>{product.name}</h3>

                    <p className="product-category">
                      {product.category || "General"}
                    </p>

                    <p className="product-description">
                      {product.description || "No description available."}
                    </p>

                    <h3 className="product-price">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </h3>

                    <p className="product-stock">
                      Stock: {product.stock ?? 0}
                    </p>

                    {!isAdmin && (
                      <button
                        className="cart-btn"
                        onClick={() => addToCart(product)}
                        disabled={product.stock <= 0}
                      >
                        {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                      </button>
                    )}

                    {isAdmin && (
                      <div className="admin-product-actions">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(product._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modern Cart Section */}
      {showCartOnly && (
        <div className="cart-container">
          <div className="cart-header">
            <div>
              <span className="cart-small-title">MY SHOPPING BAG</span>
              <h1>Shopping Cart</h1>
              <p>You have {cartCount} item(s) in your cart.</p>
            </div>

            {cart.length > 0 && (
              <button className="clear-cart-btn" onClick={clearCart}>
                Clear Cart
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>Looks like you haven't added anything yet.</p>
            </div>
          ) : (
            <div className="cart-layout">

              {/* Cart products */}
              <div className="cart-items-list">
                {cart.map((item) => {
                  const availableStock =
                    products.find((p) => p._id === item._id)?.stock ??
                    item.stock ??
                    0;

                  return (
                    <div className="cart-item-card" key={item._id}>
                      <div className="cart-item-image">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextElementSibling.style.display = "block";
                            }}
                          />
                        ) : null}

                        <span
                          className="cart-image-fallback"
                          style={{
                            display: item.image ? "none" : "block"
                          }}
                        >
                          🛍️
                        </span>
                      </div>

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>

                        <p className="cart-item-category">
                          {item.category || "General"}
                        </p>

                        <p className="cart-unit-price">
                          ₹{Number(item.price).toLocaleString("en-IN")} each
                        </p>

                        <div className="cart-quantity-row">
                          <div className="cart-quantity-controls">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() => updateQuantity(item._id, 1)}
                              disabled={item.quantity >= availableStock}
                              aria-label={`Increase quantity of ${item.name}`}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => removeFromCart(item._id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-total">
                        ₹
                        {(
                          Number(item.price) * Number(item.quantity)
                        ).toLocaleString("en-IN")}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order summary */}
              <aside className="cart-summary">
                <h2>Order Summary</h2>

                <div className="summary-row">
                  <span>Items</span>
                  <span>{cartCount}</span>
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                </div>

                <div className="summary-row">
                  <span>Delivery</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="summary-divider" />

                <div className="summary-total">
                  <span>Total</span>
                  <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
                </div>

                <p className="summary-note">
                  Your order total is based on the products in your cart.
                </p>

                <div className="cart-checkout">
                  <Checkout
                    token={token}
                    cart={cart}
                    onOrderPlaced={() => {
                      setCart([]);
                      localStorage.removeItem("cart");
                      fetchProducts();
                    }}
                  />
                </div>
              </aside>
            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default Product;
