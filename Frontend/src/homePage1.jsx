
import React from "react";
import { useNavigate } from "react-router-dom";
import "./homepage.css";

const HomePage1 = () => {
  const navigate = useNavigate();

  return (
    <div className="homepage1">

      {/* Header */}
      <header className="header">

        <div className="logo">
          CareerCanvas
        </div>

        <div className="auth-buttons">

          <button
            type="button"
            className="login-button"
            onClick={() => navigate("/login")}
          >
            Login
          </button>

          <button
            type="button"
            className="signup-button"
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </button>

        </div>

      </header>

      {/* Hero Section */}
      <section className="hero-section">

        <h1>
          Improve your Resume and showcase your journey.
        </h1>

        <p>
          Build your professional portfolio, optimize your resume
          with ATS scoring, and stand out in your career journey.
        </p>

        <button
          type="button"
          className="get-started-button"
          onClick={() => navigate("/login")}
        >
          Get Started
        </button>

      </section>

      {/* Features Section */}
      <section className="features-section">

        <div className="feature-card">
          <h2>Portfolio Builder</h2>
          <p>
            Create a stunning portfolio to showcase your projects
            and achievements.
          </p>
        </div>

        <div className="feature-card">
          <h2>Resume Helper</h2>
          <p>
            Get instant ATS feedback and optimize your resume
            for better results.
          </p>
        </div>

        <div className="feature-card">
          <h2>Share Your Work</h2>
          <p>
            Generate shareable links to showcase your portfolio
            to employers.
          </p>
        </div>

      </section>

    </div>
  );
};

export default HomePage1;
