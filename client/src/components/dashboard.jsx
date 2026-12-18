
import { useEffect, useMemo, useState } from "react";
import "./dashboard.css";

function Dashboard({ token }) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [orderResponse, productResponse] = await Promise.all([
          fetch("https://myshop-api-axo5.onrender.com/api/orders", { headers }),
          fetch("https://myshop-api-axo5.onrender.com/api/products", { headers })
        ]);

        const orderData = await orderResponse.json();
        const productData = await productResponse.json();

        if (!orderResponse.ok) {
          throw new Error(orderData.message || "Failed to load orders.");
        }

        if (!productResponse.ok) {
          throw new Error(productData.message || "Failed to load products.");
        }

        setOrders(
          Array.isArray(orderData)
            ? orderData
            : orderData.orders || []
        );

        setProducts(
          Array.isArray(productData)
            ? productData
            : productData.products || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboard();
    } else {
      setLoading(false);
      setError("Authentication required.");
    }
  }, [token]);

  const stats = useMemo(() => {
    const revenue = orders
      .filter(order => order.status !== "Cancelled")
      .reduce(
        (sum, order) => sum + Number(order.totalAmount || 0),
        0
      );

    return [
      {
        title: "Total Orders",
        value: orders.length,
        icon: "▤",
        color: "gold",
        description: "All store orders"
      },
      {
        title: "Total Revenue",
        value: `₹${revenue.toLocaleString("en-IN")}`,
        icon: "₹",
        color: "green",
        description: "Excluding cancelled orders"
      },
      {
        title: "Total Products",
        value: products.length,
        icon: "▣",
        color: "blue",
        description: "Available in store"
      },
      {
        title: "Pending Orders",
        value: orders.filter(
          order => order.status === "Pending"
        ).length,
        icon: "◷",
        color: "orange",
        description: "Waiting for processing"
      },
      {
        title: "Delivered Orders",
        value: orders.filter(
          order => order.status === "Delivered"
        ).length,
        icon: "✓",
        color: "purple",
        description: "Successfully delivered"
      }
    ];
  }, [orders, products]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 5);
  }, [orders]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-spinner"></div>
        <p>Preparing your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <span>⚠</span>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <section className="dashboard-container">

      {/* PAGE HEADER */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            STORE MANAGEMENT
          </span>

          <h2>Dashboard Overview</h2>

          <p className="dashboard-subtitle">
            Monitor your store performance and recent activity.
          </p>
        </div>

        <div className="dashboard-date">
          <span>📅</span>
          {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          })}
        </div>
      </div>

      {/* WELCOME SECTION */}
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-welcome-label">
            MYSHOP ADMIN PANEL
          </span>

          <h3>Welcome to your store!</h3>

          <p>
            Here's what's happening with your business today.
          </p>
        </div>

        <div className="dashboard-welcome-icon">
          🛍️
        </div>
      </div>

      {/* STATISTICS */}
      <div className="dashboard-section-heading">
        <div>
          <h3>Store Statistics</h3>
          <p>Your store performance at a glance</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {stats.map((item, index) => (
          <div
            className="dashboard-card"
            key={item.title}
          >
            <div className="dashboard-card-top">
              <div className={`dashboard-icon ${item.color}`}>
                {item.icon}
              </div>

              <span className="dashboard-card-number">
                0{index + 1}
              </span>
            </div>

            <div className="dashboard-card-info">
              <h3>{item.title}</h3>
              <p>{item.value}</p>
              <span>{item.description}</span>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT ORDERS */}
      <div className="dashboard-section-heading recent-heading">
        <div>
          <h3>Recent Orders</h3>
          <p>Latest customer purchases from your store</p>
        </div>

        <span className="dashboard-order-count">
          {orders.length} Total Orders
        </span>
      </div>

      <div className="dashboard-section">

        {recentOrders.length === 0 ? (
          <div className="dashboard-empty">
            <div className="dashboard-empty-icon">📦</div>
            <h4>No orders yet</h4>
            <p>New customer orders will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">

              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map(order => (
                  <tr key={order._id}>

                    <td>
                      <span className="dashboard-order-id">
                        #{order._id?.slice(-6).toUpperCase()}
                      </span>
                    </td>

                    <td>
                      <div className="dashboard-customer">
                        <div className="dashboard-customer-avatar">
                          {(
                            order.user?.name ||
                            order.shippingAddress?.fullName ||
                            "C"
                          ).charAt(0).toUpperCase()}
                        </div>

                        <span>
                          {order.user?.name ||
                            order.shippingAddress?.fullName ||
                            "Customer"}
                        </span>
                      </div>
                    </td>

                    <td>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString(
                            "en-IN"
                          )
                        : "—"}
                    </td>

                    <td>
                      <strong className="dashboard-amount">
                        ₹{Number(
                          order.totalAmount || 0
                        ).toLocaleString("en-IN")}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`dashboard-status ${String(
                          order.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {order.status || "Pending"}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* BOTTOM SUMMARY */}
      <div className="dashboard-footer-info">
        <div>
          <span className="dashboard-footer-icon">📦</span>
          <div>
            <strong>{products.length} Products</strong>
            <p>Products in your store</p>
          </div>
        </div>

        <div>
          <span className="dashboard-footer-icon">🛒</span>
          <div>
            <strong>{orders.length} Orders</strong>
            <p>Total customer orders</p>
          </div>
        </div>
      </div>

    </section>
  );
}

export default Dashboard;
