
import { useState } from "react";
import "./auth.css";

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "login" : "register";

      const body = isLogin
        ? {
            email: email.trim(),
            password
          }
        : {
            name: name.trim(),
            email: email.trim(),
            password
          };

      const res = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (isLogin) {
        if (!data.token || !data.user) {
          throw new Error("Login response is missing token or user data.");
        }

        // IMPORTANT: Send token first, then user.
        onLogin(data.token, data.user);

      } else {
        setMessageType("success");
        setMessage("Account created successfully! Please login.");

        setIsLogin(true);
        setPassword("");
        setName("");
      }

    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setMessage("");
    setPassword("");
  };

  return (
    <div className="auth-container">

      <div className="auth-background-circle circle-one"></div>
      <div className="auth-background-circle circle-two"></div>

      <div className="auth-card">

        {/* LOGO */}
        <div className="auth-logo">
          <div className="auth-logo-icon">M</div>
          <h1>
            My<span>Shop</span>
          </h1>
        </div>

        {/* HEADING */}
        <div className="auth-heading">
          <p className="auth-welcome">
            {isLogin ? "WELCOME BACK" : "JOIN OUR STORE"}
          </p>

          <h2>
            {isLogin
              ? "Login to your account"
              : "Create your account"}
          </h2>

          <p className="auth-subtitle">
            {isLogin
              ? "Enter your details to continue shopping."
              : "Create an account and start shopping today."}
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <div className="auth-field">
              <label htmlFor="auth-name">Full Name</label>

              <input
                id="auth-name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email Address</label>

            <input
              id="auth-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={
                  isLogin
                    ? "current-password"
                    : "new-password"
                }
              />

              <button
                type="button"
                className="auth-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* MESSAGE */}
          {message && (
            <div className={`auth-message ${messageType}`}>
              {message}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login Now →"
                : "Create Account →"}
          </button>

        </form>

        {/* SWITCH LOGIN / REGISTER */}
        <div className="auth-switch">
          <p>
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              className="switch-button"
              onClick={switchMode}
            >
              {isLogin ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>

        {/* FOOTER */}
        <div className="auth-footer">
          <span>© {new Date().getFullYear()} MyShop</span>
          <span>•</span>
          <span>Happy Shopping</span>
        </div>

      </div>
    </div>
  );
}

export default Auth;
