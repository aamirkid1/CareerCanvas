
import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import HomePage1 from "./homePage1.jsx";
import HomePage2 from "./homePage2.jsx";
import LoginPage from "./loginpage.jsx";
import ResumeUploadPage from "./resumeUploadPage.jsx";
import CustomizationPage from "./customizationPage.jsx";
import PortfolioPreviewPage from "./portfolioPreviewPage.jsx";
import ExportPage from "./exportPage.jsx";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setIsLoggedIn(false);
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Session expired");
        }

        const data = await response.json();

        localStorage.setItem("user", JSON.stringify(data.user));
        setIsLoggedIn(true);

      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);

      } finally {
        setCheckingAuth(false);
      }
    };

    verifySession();
  }, []);

  if (checkingAuth) {
    return <h2 style={{ textAlign: "center" }}>Loading CareerCanvas...</h2>;
  }

  return (
    <Router>
      <Routes>

        {/* Front page */}
        <Route
          path="/"
          element={<HomePage1 isLoggedIn={isLoggedIn} />}
        />

        {/* Always show login page when requested */}
        <Route
          path="/login"
          element={
            <LoginPage
              initialMode="login"
              setIsLoggedIn={setIsLoggedIn}
            />
          }
        />

        {/* Always show registration page when requested */}
        <Route
          path="/signup"
          element={
            <LoginPage
              initialMode="register"
              setIsLoggedIn={setIsLoggedIn}
            />
          }
        />

        {/* Dashboard requires authentication */}
        <Route
          path="/homepage2"
          element={
            isLoggedIn
              ? <HomePage2 />
              : <Navigate to="/login" replace />
          }
        />

        {/* Protected features */}
        <Route
          path="/upload"
          element={
            isLoggedIn
              ? <ResumeUploadPage />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/customize"
          element={
            isLoggedIn
              ? <CustomizationPage />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/preview"
          element={
            isLoggedIn
              ? <PortfolioPreviewPage />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="/export"
          element={
            isLoggedIn
              ? <ExportPage />
              : <Navigate to="/login" replace />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  );
}

export default App;
