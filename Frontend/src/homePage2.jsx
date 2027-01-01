
import React from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faHouse,
  faFileArrowUp,
  faPalette,
  faEye,
  faArrowRight,
  faBriefcase,
} from "@fortawesome/free-solid-svg-icons";

import "./homePage2.css";

const HomePage2 = () => {
  const navigate = useNavigate();

  const cards = [
    {
      number: "01",
      title: "Upload Resume",
      description:
        "Upload your existing resume and manage your professional documents in one place.",
      icon: faFileArrowUp,
      path: "/upload",
      button: "Upload Resume",
    },
    {
      number: "02",
      title: "Customize Portfolio",
      description:
        "Build your personal portfolio by adding your education, skills, projects and experience.",
      icon: faPalette,
      path: "/customize",
      button: "Customize Now",
    },
    {
      number: "03",
      title: "Preview Portfolio",
      description:
        "Review your portfolio and see how your professional profile looks before exporting.",
      icon: faEye,
      path: "/preview",
      button: "View Preview",
    },
  ];

  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <div className="dashboard-page">

      {/* Navigation */}
      <header className="dashboard-navbar">

        <div
          className="dashboard-brand"
          onClick={() => navigate("/homepage2")}
        >
          <span className="brand-icon">
            <FontAwesomeIcon icon={faBriefcase} />
          </span>

          <span>CareerCanvas</span>
        </div>

        <button
          className="dashboard-home-button"
          onClick={() => navigate("/")}
        >
          <FontAwesomeIcon icon={faHouse} />
          <span>Home</span>
        </button>

      </header>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Welcome Section */}
        <section className="dashboard-welcome">

          <span className="dashboard-label">
            YOUR CAREER SPACE
          </span>

          <h1>
            Welcome to <span>CareerCanvas</span>
          </h1>

          <p>
            Build your professional identity, create your portfolio
            and showcase your journey with confidence.
          </p>

          {user?.username && (
            <p className="dashboard-user">
              Hello, {user.username}! Ready to get started?
            </p>
          )}

        </section>

        {/* Feature Cards */}
        <section className="dashboard-features">

          <div className="dashboard-section-heading">
            <h2>Get Started</h2>

            <p>
              Choose what you would like to work on today.
            </p>
          </div>

          <div className="dashboard-cards">

            {cards.map((card) => (

              <div
                className="dashboard-card"
                key={card.number}
                onClick={() => navigate(card.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    navigate(card.path);
                  }
                }}
              >

                <div className="dashboard-card-top">

                  <span className="dashboard-card-number">
                    {card.number}
                  </span>

                  <div className="dashboard-card-icon">
                    <FontAwesomeIcon icon={card.icon} />
                  </div>

                </div>

                <div className="dashboard-card-content">

                  <h3>{card.title}</h3>

                  <p>{card.description}</p>

                </div>

                <div className="dashboard-card-footer">

                  <span>{card.button}</span>

                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="dashboard-card-arrow"
                  />

                </div>

              </div>

            ))}

          </div>

        </section>

        {/* Bottom Information */}
        <section className="dashboard-bottom">

          <div>
            <h3>Your journey starts here.</h3>

            <p>
              Create, customize and showcase your professional identity.
            </p>
          </div>

          <button
            onClick={() => navigate("/upload")}
            className="dashboard-bottom-button"
          >
            Start with your resume
            <FontAwesomeIcon icon={faArrowRight} />
          </button>

        </section>

      </main>

      {/* Footer */}
      <footer className="dashboard-footer">
        © {new Date().getFullYear()} CareerCanvas. All rights reserved.
      </footer>

    </div>
  );
};

export default HomePage2;
