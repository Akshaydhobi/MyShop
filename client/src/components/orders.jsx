
import { useEffect, useState } from "react";
import "./orders.css";

const ORDERS_API = "https://myshop-api-axo5.onrender.com/api/orders/myorders";

function Orders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(ORDERS_API, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders.");
        }

        setOrders(Array.isArray(data) ? data : data.orders || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchOrders();
    } else {
      setError("Please log in to view your orders.");
      setLoading(false);
    }
  }, [token]);

  if (loading) return <p>Loading your orders...</p>;
  if (error) return <p className="orders-error">{error}</p>;

  return (
    <section className="orders-container">
      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order._id}>
            <div className="order-header">
              <div>
                <h3>Order #{order._id.slice(-8)}</h3>
                <p>
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>

              <span className={`order-status ${order.status?.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            <div className="order-products">
              {order.items.map((item, index) => (
                <div className="order-product" key={index}>
                  <span>{item.name} × {item.quantity}</span>
                  <span>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <h3 className="order-total">
              Total: ₹{Number(order.totalAmount).toLocaleString("en-IN")}
            </h3>
          </div>
        ))
      )}
    </section>
  );
}

export default Orders;
