import { useEffect, useState } from "react";
import "./adminorders.css";

const ORDER_API = "https://myshop-api-axo5.onrender.com/api/orders";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled"
];

function AdminOrders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const response = await fetch(ORDER_API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(
        Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
            ? data.orders
            : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const updateStatus = async (orderId, status) => {
    try {
      setError("");
      setMessage("");
      setUpdatingOrderId(orderId);

      const response = await fetch(`${ORDER_API}/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      await fetchOrders(false);
      setMessage(`Order #${orderId.slice(-8)} updated successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(
    order => order.status === "Pending"
  ).length;
  const processingOrders = orders.filter(
    order => order.status === "Processing"
  ).length;
  const deliveredOrders = orders.filter(
    order => order.status === "Delivered"
  ).length;

  const formatPrice = amount =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = date => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = status =>
    String(status || "Pending").toLowerCase();

  const getAddress = address => {
    if (!address) return "Address not available";

    return [
      address.address,
      address.city,
      address.state,
      address.pincode
    ]
      .filter(Boolean)
      .join(", ") || "Address not available";
  };

  if (loading) {
    return (
      <section className="admin-orders">
        <div className="admin-orders-loading">
          <div className="admin-orders-spinner"></div>
          <p>Loading customer orders...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-orders">
      {/* Page Header */}
      <div className="admin-orders-header">
        <div>
          <span className="admin-orders-eyebrow">ORDER MANAGEMENT</span>
          <h2>Manage Orders</h2>
          <p>View customer orders and manage their delivery status.</p>
        </div>

        <button
          className="admin-orders-refresh"
          onClick={() => fetchOrders()}
          disabled={loading}
        >
          ↻ Refresh Orders
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="admin-orders-message error">
          <span>{error}</span>
          <button onClick={() => fetchOrders()}>Try Again</button>
        </div>
      )}

      {message && (
        <div className="admin-orders-message success">
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="admin-orders-summary">
        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon total">▤</div>
          <div>
            <span>Total Orders</span>
            <strong>{totalOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon pending">◷</div>
          <div>
            <span>Pending</span>
            <strong>{pendingOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon processing">↻</div>
          <div>
            <span>Processing</span>
            <strong>{processingOrders}</strong>
          </div>
        </div>

        <div className="admin-orders-stat">
          <div className="admin-orders-stat-icon delivered">✓</div>
          <div>
            <span>Delivered</span>
            <strong>{deliveredOrders}</strong>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="admin-orders-list-heading">
        <div>
          <h3>Customer Orders</h3>
          <p>{orders.length} orders found in your store</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="admin-orders-empty">
          <div className="admin-orders-empty-icon">▤</div>
          <h3>No Orders Yet</h3>
          <p>Customer orders will appear here when someone places an order.</p>
        </div>
      ) : (
        <div className="admin-orders-list">
          {orders.map(order => {
            const shippingAddress = order.shippingAddress || {};
            const items = Array.isArray(order.items) ? order.items : [];

            return (
              <article className="admin-order-card" key={order._id}>
                {/* Order Header */}
                <div className="admin-order-top">
                  <div>
                    <span className="admin-order-label">ORDER ID</span>
                    <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                    <span className="admin-order-date">
                      Placed on {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <span
                    className={`admin-order-status ${getStatusClass(order.status)}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                {/* Customer Details */}
                <div className="admin-order-information">
                  <div className="admin-order-info-block">
                    <span className="admin-order-label">CUSTOMER</span>
                    <strong>{order.user?.name || "Unknown Customer"}</strong>
                    <span>{order.user?.email || "Email unavailable"}</span>
                  </div>

                  <div className="admin-order-info-block">
                    <span className="admin-order-label">DELIVERY ADDRESS</span>
                    <strong>
                      {shippingAddress.fullName || shippingAddress.name || "Customer"}
                    </strong>
                    <span>{getAddress(shippingAddress)}</span>
                    {shippingAddress.phone && (
                      <span>Phone: {shippingAddress.phone}</span>
                    )}
                  </div>

                  <div className="admin-order-info-block amount">
                    <span className="admin-order-label">ORDER TOTAL</span>
                    <strong>{formatPrice(order.totalAmount)}</strong>
                    <span>{items.length} product types</span>
                  </div>
                </div>

                {/* Products */}
                <div className="admin-order-products">
                  <h4>Ordered Products</h4>

                  {items.length === 0 ? (
                    <p className="admin-order-no-items">
                      No product details available.
                    </p>
                  ) : (
                    items.map((item, index) => (
                      <div className="admin-order-product" key={item._id || index}>
                        <div className="admin-order-product-icon">▣</div>

                        <div className="admin-order-product-details">
                          <strong>{item.name || "Product"}</strong>
                          <span>Quantity: {item.quantity || 0}</span>
                        </div>

                        <strong className="admin-order-product-price">
                          {formatPrice(
                            Number(item.price || 0) * Number(item.quantity || 0)
                          )}
                        </strong>
                      </div>
                    ))
                  )}
                </div>

                {/* Status Controls */}
                <div className="admin-order-footer">
                  <div>
                    <label htmlFor={`status-${order._id}`}>
                      Update Order Status
                    </label>
                    <select
                      id={`status-${order._id}`}
                      value={order.status || "Pending"}
                      disabled={updatingOrderId === order._id}
                      onChange={e => updateStatus(order._id, e.target.value)}
                    >
                      {ORDER_STATUSES.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {updatingOrderId === order._id && (
                    <span className="admin-order-updating">
                      Updating...
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AdminOrders;