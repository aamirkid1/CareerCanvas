
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./loginpage.css";

const LoginPage = ({ setIsLoggedIn, initialMode = "login" }) => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(initialMode === "login");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const switchForm = (loginMode) => {
    setIsLogin(loginMode);
    setError("");
    setSuccess("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    if (!isLogin && !email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!isLogin && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin
        ? "/api/auth/login"
        : "/api/auth/register";

      const body = isLogin
        ? {
            username: username.trim(),
            password,
          }
        : {
            username: username.trim(),
            email: email.trim(),
            password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed."
        );
      }

      if (isLogin) {
        // Login successful
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        setIsLoggedIn(true);

        navigate("/homepage2", { replace: true });

      } else {
        // Registration successful.
        // Do not automatically log in.
        setUsername("");
        setEmail("");
        setPassword("");

        setIsLogin(true);

        setSuccess(
          "Registration successful! Please log in with your new account."
        );
      }

    } catch (err) {
      console.error("Authentication error:", err);
      setError(err.message || "Unable to connect to the server.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="form-container">

        <h1>Welcome to CareerCanvas</h1>

        <div className="auth-buttons">

          <button
            type="button"
            className={`auth-button ${isLogin ? "active" : ""}`}
            onClick={() => {
              switchForm(true);
              navigate("/login");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={`auth-button ${!isLogin ? "active" : ""}`}
            onClick={() => {
              switchForm(false);
              navigate("/signup");
            }}
          >
            Sign Up
          </button>

        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p style={{
            color: "green",
            marginBottom: "15px"
          }}>
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label htmlFor="username">
              Username {isLogin && "(or Email)"}
            </label>

            <input
              type="text"
              id="username"
              placeholder="Enter username or email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />

          </div>

          {!isLogin && (
            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

            </div>
          )}

          <div className="form-group password-group">

            <label htmlFor="password">
              Password
            </label>

            <div className="password-input-container">

              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  isLogin ? "current-password" : "new-password"
                }
                required
              />

              <span
                className="password-toggle"
                role="button"
                tabIndex={0}
                onClick={() => setShowPassword(!showPassword)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setShowPassword(!showPassword);
                  }
                }}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </span>

            </div>

          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>

        </form>

        <p style={{ marginTop: "20px" }}>
          {isLogin
            ? "Don't have an account? "
            : "Already have an account? "}

          <span
            style={{
              color: "#007bff",
              cursor: "pointer",
              fontWeight: "bold"
            }}
            onClick={() => {
              switchForm(!isLogin);
              navigate(isLogin ? "/signup" : "/login");
            }}
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>

      </div>

      <div className="info-section">

        <h2>Elevate Your Career Journey</h2>

        <p>
          Create stunning portfolios, optimize your resume
          with ATS scoring, and showcase your professional
          achievements all in one place.
        </p>

        <div className="features">

          <div className="feature">
            <h3>Portfolio Builder</h3>
            <p>
              Create and customize your professional
              portfolio with ease.
            </p>
          </div>

          <div className="feature">
            <h3>Resume Helper</h3>
            <p>
              Get instant ATS feedback and improve
              your resume.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default LoginPage;
