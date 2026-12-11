
import { useState } from "react";
import api from "./services/api";
import "./index.css";
import Dashboard from "./pages/Dashboard";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  // Get saved user from localStorage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Handle login and registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const endpoint = isLogin
        ? "/auth/login"
        : "/auth/register";

      const payload = isLogin
        ? {
            email: form.email,
            password: form.password
          }
        : form;

      const response = await api.post(endpoint, payload);

      if (isLogin) {
        // Save JWT token
        localStorage.setItem("token", response.data.token);

        // Save user details
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );

        // Update user state
        setUser(response.data.user);

        setMessage("Login successful!");
      } else {
        // Registration successful
        setMessage(
          "Account created successfully. Please login."
        );

        setIsLogin(true);

        setForm({
          name: "",
          email: form.email,
          password: ""
        });
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setMessage("");

    setForm({
      name: "",
      email: "",
      password: ""
    });

    setIsLogin(true);
  };

  // Show Dashboard after successful login
  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // Login and Registration UI
  return (
    <div className="auth-container">

      <section className="brand-panel">
        <div className="brand-content">

          <div className="brand-logo">H</div>

          <h1>HireFlow</h1>

          <p className="brand-tagline">
            Take control of your career.
            Turn applications into opportunities.
          </p>

          <div className="brand-features">
            <div> Track every job application</div>
            <div> Organize interviews and deadlines</div>
            <div> Measure your career progress</div>
          </div>

        </div>

        <p className="brand-footer">
          BUILD YOUR FUTURE WITH CONFIDENCE.
        </p>
      </section>

      <section className="form-panel">
        <div className="auth-form">

          <p className="form-label">
            {isLogin ? "WELCOME BACK" : "GET STARTED"}
          </p>

          <h2>
            {isLogin
              ? "Sign in to HireFlow"
              : "Create your account"}
          </h2>

          <p className="form-description">
            {isLogin
              ? "Enter your details to access your workspace."
              : "Create an account and start organizing your career."}
          </p>

          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <div className="input-group">
                <label>Full name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label>Email address</label>

              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            {message && (
              <div
                className={
                  message.includes("successful") ||
                  message.includes("created successfully")
                    ? "success-message"
                    : "error-message"
                }
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In →"
                  : "Create Account →"}
            </button>

          </form>

          <div className="switch-auth">

            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");

                setForm({
                  name: "",
                  email: "",
                  password: ""
                });
              }}
            >
              {isLogin
                ? "Create account"
                : "Sign in"}
            </button>

          </div>

          <p className="form-footer">
            © 2026 HireFlow. All rights reserved.
          </p>

        </div>
      </section>

    </div>
  );
}

export default App;
