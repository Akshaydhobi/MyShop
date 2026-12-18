
import { useEffect, useState } from "react";
import "./customers.css";

const USERS_API = "https://myshop-api-axo5.onrender.com/api/users";

function Customers({ token }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchCustomers = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const response = await fetch(USERS_API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load customers.");
      }

      setCustomers(
        Array.isArray(data)
          ? data
          : Array.isArray(data.users)
            ? data.users
            : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCustomers();
    }
  }, [token]);

  const totalCustomers = customers.filter(
    user => user.role !== "admin"
  ).length;

  const totalAdmins = customers.filter(
    user => user.role === "admin"
  ).length;

  const filteredCustomers = customers.filter(customer => {
    const name = customer.name || "";
    const email = customer.email || "";
    const query = search.toLowerCase().trim();

    return (
      name.toLowerCase().includes(query) ||
      email.toLowerCase().includes(query)
    );
  });

  const getInitials = name => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join("");
  };

  const formatDate = date => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <section className="customers-container">
        <div className="customers-loading">
          <div className="customers-spinner"></div>
          <p>Loading customers...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="customers-container">
      {/* Header */}
      <div className="customers-header">
        <div>
          <span className="customers-eyebrow">
            CUSTOMER MANAGEMENT
          </span>
          <h2>Customers</h2>
          <p>View and manage all registered users in your store.</p>
        </div>

        <button
          className="customers-refresh"
          onClick={() => fetchCustomers(false)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="customers-error">
          <span>{error}</span>
          <button onClick={() => fetchCustomers(false)}>
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="customers-summary">
        <div className="customer-summary-card">
          <div className="customer-summary-icon total">♙</div>
          <div>
            <span>Total Customers</span>
            <strong>{totalCustomers}</strong>
            <small>Registered store customers</small>
          </div>
        </div>

        <div className="customer-summary-card">
          <div className="customer-summary-icon admins">♛</div>
          <div>
            <span>Total Admins</span>
            <strong>{totalAdmins}</strong>
            <small>Store administrators</small>
          </div>
        </div>

        <div className="customer-summary-card">
          <div className="customer-summary-icon users">▤</div>
          <div>
            <span>Total Accounts</span>
            <strong>{customers.length}</strong>
            <small>All registered accounts</small>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="customers-table-card">
        <div className="customers-table-heading">
          <div>
            <h3>All Customers</h3>
            <p>Customer information and account details.</p>
          </div>

          <span className="customers-count">
            {filteredCustomers.length} records
          </span>
        </div>

        {/* Search */}
        <div className="customers-search">
          <span className="customers-search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search by customer name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              className="customers-clear-search"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Email Address</th>
                <th>Account Role</th>
                <th>Joined Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer, index) => (
                  <tr key={customer._id}>
                    <td className="customers-row-number">
                      {index + 1}
                    </td>

                    <td>
                      <div className="customer-profile">
                        <div className="customer-avatar">
                          {getInitials(customer.name)}
                        </div>

                        <div className="customer-profile-info">
                          <strong>
                            {customer.name || "Unknown User"}
                          </strong>
                          <span>Store account</span>
                        </div>
                      </div>
                    </td>

                    <td className="customer-email">
                      {customer.email || "N/A"}
                    </td>

                    <td>
                      <span
                        className={`customer-role ${
                          customer.role === "admin"
                            ? "admin-role"
                            : "user-role"
                        }`}
                      >
                        {customer.role || "user"}
                      </span>
                    </td>

                    <td className="customer-joined-date">
                      {formatDate(customer.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="customers-empty">
                    <div className="customers-empty-icon">⌕</div>
                    <strong>No customers found</strong>
                    <span>
                      Try searching with a different name or email.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="customers-table-footer">
          Showing {filteredCustomers.length} of {customers.length} accounts
        </div>
      </div>
    </section>
  );
}

export default Customers;
