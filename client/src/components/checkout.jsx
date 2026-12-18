
import { useMemo, useState } from "react";
import "./checkout.css";

const ORDER_API = "https://myshop-api-axo5.onrender.com/api/orders";

function Checkout({ token, cart, onOrderPlaced }) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0
      ),
    [cart]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setOrderId("");

    if (!token) {
      setError("Please log in before placing an order.");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(ORDER_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.quantity
          })),
          shippingAddress: formData
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place order.");
      }

      setMessage("Your order was placed successfully!");
      setOrderId(data.order?._id || "");

      setFormData({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: ""
      });

      if (onOrderPlaced) {
        onOrderPlaced();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="checkout-container">

      <div className="checkout-heading">
        <span className="checkout-small-title">
          MYSHOP / SECURE CHECKOUT
        </span>

        <h2>Complete Your Order</h2>

        <p>Enter your delivery details to place your order.</p>
      </div>

      {error && (
        <div className="checkout-error">
          <strong>!</strong> {error}
        </div>
      )}

      {message && (
        <div className="checkout-success">
          <div className="success-icon">✓</div>
          <h3>Order Successful!</h3>
          <p>{message}</p>

          {orderId && (
            <p className="checkout-order-id">
              Order ID: {orderId}
            </p>
          )}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="checkout-empty">
          <h3>Your cart is empty</h3>
          <p>Add some products before proceeding to checkout.</p>
        </div>
      ) : (
        <div className="checkout-content">

          {/* ORDER SUMMARY */}

          <div className="checkout-summary">
            <div className="checkout-section-heading">
              <div>
                <span className="checkout-step">01</span>
                <h3>Order Summary</h3>
              </div>

              <span className="checkout-items-count">
                {cart.length} Products
              </span>
            </div>

            <div className="checkout-products">
              {cart.map((item) => (
                <div className="checkout-item" key={item._id}>
                  <div className="checkout-product-info">
                    <strong>{item.name}</strong>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong className="checkout-product-price">
                    ₹{(
                      Number(item.price) * item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-price-details">
              <div className="checkout-price-row">
                <span>Subtotal</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>

              <div className="checkout-price-row">
                <span>Delivery</span>
                <span className="checkout-free">Calculated at checkout</span>
              </div>

              <div className="checkout-final-total">
                <span>Total Amount</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>
            </div>
          </div>

          {/* DELIVERY FORM */}

          <div className="checkout-delivery">
            <div className="checkout-section-heading">
              <div>
                <span className="checkout-step">02</span>
                <h3>Delivery Information</h3>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="checkout-form">

              <div className="checkout-field">
                <label>Full Name</label>
                <input
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>Mobile Number</label>
                <input
                  name="phone"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>Full Address</label>
                <textarea
                  name="address"
                  placeholder="House number, street, area, landmark..."
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="checkout-form-row">
                <div className="checkout-field">
                  <label>City</label>
                  <input
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>State</label>
                  <input
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="checkout-field">
                <label>PIN Code</label>
                <input
                  name="pincode"
                  placeholder="6-digit PIN code"
                  value={formData.pincode}
                  onChange={handleChange}
                  maxLength={6}
                  required
                />
              </div>

              <div className="checkout-security-note">
                <span>🔒</span>
                Your delivery information is submitted securely.
              </div>

              <button
                type="submit"
                disabled={loading || cart.length === 0}
              >
                {loading ? "Placing Your Order..." : "Place Order →"}
              </button>

            </form>
          </div>

        </div>
      )}
    </section>
  );
}

export default Checkout;
