
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import PortfolioDocument from "./PortfolioDocument";
import "./exportPage.css";

const ExportPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const pdfTargetRef = useRef(null);

  const [portfolio, setPortfolio] = useState(
    location.state?.portfolioData || null
  );
  const [loading, setLoading] = useState(
    !location.state?.portfolioData
  );
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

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
          setError(err.message || "Failed to load portfolio.");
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

  const goPreview = () => {
    navigate("/preview", {
      state: { portfolioData: portfolio },
    });
  };

  const goEdit = () => {
    navigate("/customize", {
      state: { portfolioData: portfolio },
    });
  };

  const downloadPDF = async () => {
    const element = pdfTargetRef.current;

    if (!element || generating) return;

    setGenerating(true);
    setError("");

    try {
      // Wait for web fonts to finish loading.
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      // Wait for profile and other images to load.
      const images = Array.from(element.querySelectorAll("img"));

      await Promise.all(
        images.map((img) => {
          if (img.complete) return Promise.resolve();

          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        imageTimeout: 15000,
        scrollX: 0,
        scrollY: 0,
        windowWidth: Math.max(
          document.documentElement.clientWidth,
          element.scrollWidth
        ),
      });

      if (!canvas.width || !canvas.height) {
        throw new Error("Could not capture the portfolio.");
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = 190;
      const pageHeight = 277;

      // Calculate the source canvas height for one PDF page.
      const sourcePageHeight = Math.floor(
        (canvas.width * pageHeight) / pageWidth
      );

      let position = 0;
      let pageNumber = 0;

      while (position < canvas.height) {
        const sliceHeight = Math.min(
          sourcePageHeight,
          canvas.height - position
        );

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;

        const context = pageCanvas.getContext("2d");

        if (!context) {
          throw new Error("Could not prepare PDF page.");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

        context.drawImage(
          canvas,
          0,
          position,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );

        if (pageNumber > 0) {
          pdf.addPage();
        }

        const imageHeight =
          (sliceHeight * pageWidth) / canvas.width;

        pdf.addImage(
          pageCanvas.toDataURL("image/jpeg", 0.95),
          "JPEG",
          10,
          10,
          pageWidth,
          imageHeight,
          undefined,
          "FAST"
        );

        position += sliceHeight;
        pageNumber++;

        pageCanvas.width = 0;
        pageCanvas.height = 0;
      }

      const safeFilename = (
        portfolio?.personal?.name || "My"
      )
        .trim()
        .replace(/[^a-z0-9-_]+/gi, "_");

      pdf.save(`${safeFilename}-Portfolio.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);

      setError(
        err.message ||
          "Unable to generate the PDF. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="export-message">
        Loading portfolio...
      </div>
    );
  }

  if (error && !portfolio) {
    return (
      <div className="export-message">
        <h2>Portfolio unavailable</h2>
        <p>{error}</p>

        <button onClick={() => navigate("/customize")}>
          Back to Customization
        </button>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="export-message">
        <h2>Portfolio unavailable</h2>
        <button onClick={() => navigate("/customize")}>
          Back to Customization
        </button>
      </div>
    );
  }

  return (
    <div className="export-page">
      <header className="export-toolbar">
        <div className="export-brand">
          <strong>CareerCanvas</strong>
          <span> / Export Portfolio</span>
        </div>

        <div className="export-toolbar-actions">
          <button
            className="export-back-button"
            onClick={goPreview}
            disabled={generating}
          >
            ← Back to Preview
          </button>

          <button
            className="export-download-button"
            onClick={downloadPDF}
            disabled={generating}
          >
            {generating
              ? "Generating PDF..."
              : "↓ Download PDF"}
          </button>
        </div>
      </header>

      <main className="export-main">
        <div className="export-heading">
          <p>FINAL STEP</p>
          <h1>Export Your Portfolio</h1>
          <span>
            Review your portfolio and download a PDF copy.
          </span>
        </div>

        {error && (
          <div className="export-error" role="alert">
            {error}
          </div>
        )}

        <div className="export-document-wrapper">
          <div
            className="export-pdf-target"
            ref={pdfTargetRef}
          >
            <PortfolioDocument portfolio={portfolio} />
          </div>
        </div>

        <div className="export-bottom-actions">
          <button
            className="export-back-button"
            onClick={goEdit}
            disabled={generating}
          >
            ← Edit Portfolio
          </button>

          <button
            className="export-download-button"
            onClick={downloadPDF}
            disabled={generating}
          >
            {generating
              ? "Generating PDF..."
              : "Download Portfolio PDF"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default ExportPage;
