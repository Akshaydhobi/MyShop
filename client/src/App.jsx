
import { useCallback, useEffect, useState } from "react";

import "./App.css";
import "./admin-layout.css";

import Auth from "./components/auth";
import Product from "./components/product";
import Orders from "./components/orders";
import AdminOrders from "./components/adminorders";
import Dashboard from "./components/dashboard";
import Customers from "./components/customers";
import AdminProducts from "./components/adminproducts";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("products");
  const [cartCount, setCartCount] = useState(0);

  // Admin sidebar controls
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const updateCartCount = useCallback(() => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];

      const count = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      );

      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    updateCartCount();

    window.addEventListener("storage", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
    };
  }, [updateCartCount]);

  const handleLogin = (loginToken, loginUser) => {
    localStorage.setItem("token", loginToken);
    localStorage.setItem("user", JSON.stringify(loginUser));

    setToken(loginToken);
    setUser(loginUser);

    setActivePage(
      loginUser.role === "admin" ? "dashboard" : "products"
    );

    updateCartCount();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setActivePage("products");
    setCartCount(0);
    setMobileMenuOpen(false);
  };

  if (!token || !user) {
    return <Auth onLogin={handleLogin} />;
  }

  // =====================================
  // ADMIN INTERFACE ONLY
  // =====================================

  if (user.role === "admin") {
    const adminPages = [
      {
        id: "dashboard",
        icon: "▦",
        label: "Dashboard",
        description: "Overview"
      },
      {
        id: "adminproducts",
        icon: "▣",
        label: "Products",
        description: "Manage inventory"
      },
      {
        id: "adminorders",
        icon: "▤",
        label: "Manage Orders",
        description: "Track orders"
      },
      {
        id: "customers",
        icon: "♙",
        label: "Customers",
        description: "Customer details"
      }
    ];

    const pageTitles = {
      dashboard: "Dashboard",
      adminproducts: "Products",
      adminorders: "Manage Orders",
      customers: "Customers"
    };

    const changeAdminPage = (page) => {
      setActivePage(page);
      setMobileMenuOpen(false);
    };

    return (
      <div
        className={`admin-layout ${
          sidebarCollapsed ? "admin-sidebar-collapsed" : ""
        } ${mobileMenuOpen ? "admin-mobile-open" : ""}`}
      >
        {mobileMenuOpen && (
          <button
            className="admin-mobile-overlay"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <aside className="admin-sidebar">
          <div className="admin-logo">
            <div className="admin-logo-mark">M</div>

            <div className="admin-logo-text">
              <h2>MyShop</h2>
              <span>ADMIN PANEL</span>
            </div>

            <button
              className="admin-mobile-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>

          <div className="admin-nav-heading">
            MENU
          </div>

          <nav className="admin-nav">
            {adminPages.map((page) => (
              <button
                key={page.id}
                title={sidebarCollapsed ? page.label : ""}
                className={`admin-nav-button ${
                  activePage === page.id ? "active" : ""
                }`}
                onClick={() => changeAdminPage(page.id)}
              >
                <span className="admin-nav-icon">
                  {page.icon}
                </span>

                <span className="admin-nav-text">
                  <span className="admin-nav-label">
                    {page.label}
                  </span>
                  <span className="admin-nav-description">
                    {page.description}
                  </span>
                </span>

                <span className="admin-nav-arrow">›</span>
              </button>
            ))}
          </nav>

          <div className="admin-sidebar-bottom">
            <div className="admin-sidebar-user">
              <div className="admin-sidebar-avatar">
                {user.name?.charAt(0).toUpperCase() || "A"}
              </div>

              <div className="admin-sidebar-user-info">
                <strong>{user.name || "Admin"}</strong>
                <span>Administrator</span>
              </div>
            </div>

            <button
              className="admin-logout"
              onClick={handleLogout}
              title={sidebarCollapsed ? "Logout" : ""}
            >
              <span className="admin-logout-icon">↪</span>
              <span className="admin-logout-text">Logout</span>
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button
                className="admin-menu-toggle"
                onClick={() => {
                  if (window.innerWidth <= 768) {
                    setMobileMenuOpen(true);
                  } else {
                    setSidebarCollapsed(!sidebarCollapsed);
                  }
                }}
                aria-label="Toggle sidebar"
              >
                ☰
              </button>

              <div className="admin-page-heading">
                <span className="admin-breadcrumb">
                  MYSHOP / ADMIN
                </span>
                <h3>{pageTitles[activePage] || "Admin Panel"}</h3>
              </div>
            </div>

            <div className="admin-topbar-right">
              <div className="admin-topbar-profile">
                <div className="admin-topbar-avatar">
                  {user.name?.charAt(0).toUpperCase() || "A"}
                </div>

                <div className="admin-topbar-user-info">
                  <strong>{user.name || "Admin"}</strong>
                  <span>Administrator</span>
                </div>
              </div>
            </div>
          </header>

          <section className="admin-content">
            {activePage === "dashboard" && (
              <Dashboard token={token} />
            )}

            {activePage === "adminproducts" && (
              <AdminProducts token={token} />
            )}

            {activePage === "adminorders" && (
              <AdminOrders token={token} />
            )}

            {activePage === "customers" && (
              <Customers token={token} />
            )}
          </section>
        </main>
      </div>
    );
  }

  // =====================================
  // CUSTOMER INTERFACE - UNCHANGED
  // =====================================

  return (
    <div className="customer-layout">
      <header className="customer-header">
        <div className="customer-logo">
          <div className="customer-logo-icon">
            M
          </div>

          <h2>
            My<span>Shop</span>
          </h2>
        </div>

        <nav className="customer-navigation">
          <button
            className={activePage === "products" ? "active" : ""}
            onClick={() => setActivePage("products")}
          >
            🛍️ Products
          </button>

          <button
            className={activePage === "orders" ? "active" : ""}
            onClick={() => setActivePage("orders")}
          >
            📦 My Orders
          </button>

          <button
            className={activePage === "cart" ? "active" : ""}
            onClick={() => setActivePage("cart")}
          >
            🛒 Cart
            <span className="cart-count">{cartCount}</span>
          </button>
        </nav>

        <div className="customer-account">
          <div className="customer-profile">
            <div className="customer-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <small>Welcome back</small>
              <strong>{user.name}</strong>
            </div>
          </div>

          <button
            className="customer-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="customer-main">
        {activePage === "products" && (
          <Product
            token={token}
            isAdmin={false}
            onCartUpdate={updateCartCount}
          />
        )}

        {activePage === "orders" && (
          <Orders token={token} />
        )}

        {activePage === "cart" && (
          <Product
            token={token}
            isAdmin={false}
            onCartUpdate={updateCartCount}
            showCartOnly={true}
          />
        )}
      </main>

      <footer className="customer-footer">
        <p>
          © {new Date().getFullYear()} MyShop. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default App;
