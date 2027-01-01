
import React from "react";
import "./PortfolioDocument.css";

const DEFAULT_SECTIONS = [
  "about",
  "education",
  "skills",
  "projects",
  "experience",
  "certifications",
  "social",
];

const splitList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
};

const safeUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`
    );
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
};

const ExternalLink = ({ value, children }) => {
  const href = safeUrl(value);
  if (!href) return null;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
};

const PortfolioDocument = ({ portfolio = {} }) => {
  const personal = portfolio.personal || {};
  const skills = portfolio.skills || {};
  const social = portfolio.social || {};

  const education = Array.isArray(portfolio.education)
    ? portfolio.education : [];

  const projects = Array.isArray(portfolio.projects)
    ? portfolio.projects : [];

  const experience = Array.isArray(portfolio.experience)
    ? portfolio.experience : [];

  const certifications = Array.isArray(portfolio.certifications)
    ? portfolio.certifications : [];

  const template = portfolio.template || "modern";
  const theme = portfolio.theme || {};

  const accent = theme.color || "#2563eb";
  const font = theme.font || "Arial, Helvetica, sans-serif";

  const sections =
    Array.isArray(portfolio.sections) && portfolio.sections.length
      ? portfolio.sections
      : DEFAULT_SECTIONS;

  const imageSrc = personal.profileImage
    ? /^(https?:|data:|blob:)/i.test(personal.profileImage)
      ? personal.profileImage
      : `${window.location.origin}${personal.profileImage.startsWith("/") ? "" : "/"}${personal.profileImage}`
    : "";

  const renderSection = (section) => {
    switch (section) {
      case "about":
        return portfolio.about?.trim() ? (
          <section className="pc-section" key="about">
            <h2>About Me</h2>
            <p>{portfolio.about}</p>
          </section>
        ) : null;

      case "education": {
        const items = education.filter(
          (item) => item.degree || item.college || item.institution
        );

        return items.length ? (
          <section className="pc-section" key="education">
            <h2>Education</h2>

            {items.map((item, index) => (
              <article className="pc-entry" key={item.id || index}>
                <div className="pc-entry-heading">
                  <h3>{item.degree || "Education"}</h3>
                  {item.graduationYear && (
                    <span>{item.graduationYear}</span>
                  )}
                </div>

                <p className="pc-entry-subtitle">
                  {item.college || item.institution}
                </p>

                {item.achievements && <p>{item.achievements}</p>}
              </article>
            ))}
          </section>
        ) : null;
      }

      case "skills": {
        const technical = splitList(skills.technical);
        const soft = splitList(skills.soft);

        return technical.length || soft.length ? (
          <section className="pc-section" key="skills">
            <h2>Skills</h2>

            {technical.length > 0 && (
              <div className="pc-skill-group">
                <h3>Technical Skills</h3>
                <div className="pc-tags">
                  {technical.map((item, index) => (
                    <span key={index}>{item}</span>
                  ))}
                </div>
              </div>
            )}

            {soft.length > 0 && (
              <div className="pc-skill-group">
                <h3>Soft Skills</h3>
                <div className="pc-tags">
                  {soft.map((item, index) => (
                    <span key={index}>{item}</span>
                  ))}
                </div>
              </div>
            )}
          </section>
        ) : null;
      }

      case "projects": {
        const items = projects.filter(
          (item) => item.name || item.description
        );

        return items.length ? (
          <section className="pc-section" key="projects">
            <h2>Projects</h2>

            <div className="pc-project-grid">
              {items.map((item, index) => (
                <article className="pc-project-card" key={item.id || index}>
                  <h3>{item.name || "Project"}</h3>

                  {item.description && <p>{item.description}</p>}

                  {item.technologies && (
                    <p className="pc-meta">
                      <strong>Technologies:</strong> {item.technologies}
                    </p>
                  )}

                  <div className="pc-links">
                    <ExternalLink value={item.github}>
                      GitHub
                    </ExternalLink>

                    <ExternalLink value={item.liveLink || item.demo}>
                      Live Demo
                    </ExternalLink>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null;
      }

      case "experience": {
        const items = experience.filter(
          (item) => item.role || item.company || item.organization
        );

        return items.length ? (
          <section className="pc-section" key="experience">
            <h2>Experience</h2>

            {items.map((item, index) => (
              <article className="pc-entry" key={item.id || index}>
                <h3>{item.role || item.position || "Experience"}</h3>

                <p className="pc-entry-subtitle">
                  {item.company || item.organization}
                </p>

                {item.duration && (
                  <p className="pc-meta">{item.duration}</p>
                )}

                {item.description && <p>{item.description}</p>}
              </article>
            ))}
          </section>
        ) : null;
      }

      case "certifications": {
        const items = certifications.filter(
          (item) => item.name || item.title
        );

        return items.length ? (
          <section className="pc-section" key="certifications">
            <h2>Certifications & Achievements</h2>

            {items.map((item, index) => (
              <article className="pc-entry" key={item.id || index}>
                <h3>{item.name || item.title}</h3>

                <p className="pc-entry-subtitle">
                  {item.issuer || item.organization}
                </p>

                {item.year && <p className="pc-meta">{item.year}</p>}

                <div className="pc-links">
                  <ExternalLink value={item.link || item.url}>
                    View Certificate
                  </ExternalLink>
                </div>
              </article>
            ))}
          </section>
        ) : null;
      }

      case "social": {
        const links = [
          ["GitHub", social.github],
          ["LinkedIn", social.linkedin],
          ["Personal Website", social.portfolio || social.website],
          ["Other Profile", social.other],
        ].filter(([, value]) => value?.trim());

        return links.length ? (
          <section className="pc-section" key="social">
            <h2>Find Me Online</h2>

            <div className="pc-social-links">
              {links.map(([label, value]) => (
                <ExternalLink key={label} value={value}>
                  {label}
                </ExternalLink>
              ))}
            </div>
          </section>
        ) : null;
      }

      default:
        return null;
    }
  };

  return (
    <article
      className={`pc-document pc-template-${template}`}
      style={{
        "--pc-accent": accent,
        "--pc-font": font,
      }}
    >
      <header className="pc-header">
        {imageSrc && (
          <img
            className="pc-avatar"
            src={imageSrc}
            alt="Profile"
          />
        )}

        <div className="pc-intro">
          <p className="pc-eyebrow">PORTFOLIO</p>

          <h1>{personal.name || "Your Name"}</h1>

          {personal.title && <h2>{personal.title}</h2>}

          <div className="pc-contact">
            {personal.email && <span>{personal.email}</span>}
            {personal.phone && <span>{personal.phone}</span>}
            {personal.location && <span>{personal.location}</span>}
          </div>
        </div>
      </header>

      <div className="pc-content">
        {sections.map(renderSection)}
      </div>
    </article>
  );
};

export default PortfolioDocument;
