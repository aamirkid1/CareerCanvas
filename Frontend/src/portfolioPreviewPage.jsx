
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PortfolioDocument from "./PortfolioDocument";
import "./portfolioPreviewPage.css";

const PortfolioPreviewPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [portfolio, setPortfolio] = useState(
    location.state?.portfolioData || null
  );

  const [loading, setLoading] = useState(!location.state?.portfolioData);
  const [error, setError] = useState("");
  const [previewMode, setPreviewMode] = useState("desktop");

  useEffect(() => {
    if (portfolio) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in again.");
      setLoading(false);
      return;
    }

    let active = true;

    const loadPortfolio = async () => {
      try {
        const response = await fetch("/api/portfolios/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Could not load portfolio."
          );
        }

        if (!result.portfolio?.portfolioData) {
          throw new Error("No saved portfolio was found.");
        }

        if (active) {
          setPortfolio(result.portfolio.portfolioData);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load portfolio.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPortfolio();

    return () => {
      active = false;
    };
  }, [portfolio]);

  const goBack = () => {
    navigate("/customize", {
      state: { portfolioData: portfolio },
    });
  };

  const continueToExport = () => {
    navigate("/export", {
      state: { portfolioData: portfolio },
    });
  };

  if (loading) {
    return (
      <div className="portfolio-preview-message">
        <h2>Loading your portfolio...</h2>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="portfolio-preview-message">
        <h2>Portfolio unavailable</h2>
        <p>{error || "No portfolio data found."}</p>

        <button onClick={() => navigate("/customize")}>
          Back to Customization
        </button>
      </div>
    );
  }

  return (
    <div className="portfolio-preview-page">
      <header className="portfolio-preview-toolbar">
        <div className="portfolio-brand">
          <strong>CareerCanvas</strong>
          <span> / Portfolio Preview</span>
        </div>

        <div className="portfolio-toolbar-actions">
          <button
            className="portfolio-back-button"
            onClick={goBack}
          >
            ← Back to Edit
          </button>

          <button
            className="portfolio-continue-button"
            onClick={continueToExport}
          >
            Continue to Export →
          </button>
        </div>
      </header>

      <main className="portfolio-preview-container">
        <div className="portfolio-preview-heading">
          <p>YOUR PORTFOLIO</p>
          <h1>Preview Your Work</h1>
          <span>
            See how your portfolio looks on different devices.
          </span>
        </div>

        <div className="portfolio-device-toolbar">
          <div className="portfolio-device-label">
            <strong>Preview Mode</strong>
            <span>Choose a device size</span>
          </div>

          <div className="portfolio-device-buttons">
            <button
              type="button"
              className={
                previewMode === "desktop" ? "active" : ""
              }
              onClick={() => setPreviewMode("desktop")}
              aria-pressed={previewMode === "desktop"}
            >
              <span>▣</span> Desktop
            </button>

            <button
              type="button"
              className={
                previewMode === "mobile" ? "active" : ""
              }
              onClick={() => setPreviewMode("mobile")}
              aria-pressed={previewMode === "mobile"}
            >
              <span>▯</span> Mobile
            </button>
          </div>
        </div>

        <div
          className={`portfolio-preview-stage ${
            previewMode === "mobile"
              ? "mobile-preview-stage"
              : "desktop-preview-stage"
          }`}
        >
          <div
            className={`portfolio-preview-viewport ${
              previewMode === "mobile"
                ? "mobile-preview-viewport"
                : "desktop-preview-viewport"
            }`}
          >
            <PortfolioDocument portfolio={portfolio} />
          </div>
        </div>

        <div className="portfolio-preview-bottom">
          <button
            className="portfolio-back-button"
            onClick={goBack}
          >
            ← Continue Editing
          </button>

          <button
            className="portfolio-continue-button"
            onClick={continueToExport}
          >
            Continue to Export →
          </button>
        </div>
      </main>
    </div>
  );
};

export default PortfolioPreviewPage;
