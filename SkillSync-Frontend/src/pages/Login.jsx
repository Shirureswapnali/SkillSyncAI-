
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { api } from "../lib/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { setRole, setUserId, setUser } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password
      });

      const { access_token, user } = response.data;

      if (!access_token || !user) {
        setError("Invalid response from the server.");
        return;
      }

      if (user.role !== "Client" && user.role !== "Developer") {
        setError("Invalid user role.");
        return;
      }

      // Save JWT token and login information.
      localStorage.setItem("skillsync_token", access_token);
      localStorage.setItem("skillsync_logged_in", "true");
      localStorage.setItem("skillsync_user_email", user.email);
      localStorage.setItem("skillsync-role", user.role);
      localStorage.setItem("skillsync-user", user.id);
      localStorage.setItem(
        "skillsync_user_data",
        JSON.stringify(user)
      );

      // Update React application context.
      setRole(user.role);
      setUserId(user.id);
      setUser(user);

      // Redirect after successful login.
      navigate("/overview", { replace: true });

    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.msg ||
        "Unable to connect to the server. Please try again.";

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>Welcome Back!</h1>

        <p className="login-subtitle">
          Login to continue your SkillSync journey.
        </p>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="login-field">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="login-field">
            <label>Password</label>

            <div className="password-wrapper">

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* Registration Link */}
        <div className="register-link">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </div>

      </div>
    </div>
  );
}

export default Login;
