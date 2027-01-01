
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./customizationPage.css";

const SECTION_OPTIONS = [
  "about",
  "education",
  "skills",
  "projects",
  "experience",
  "certifications",
  "social",
];

const SECTION_LABELS = {
  about: "About Me",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  certifications: "Certifications",
  social: "Social Links",
};

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const initialPortfolio = {
  personal: {
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    profileImage: "",
  },
  about: "",
  education: [
    {
      id: createId(),
      college: "",
      degree: "",
      graduationYear: "",
      achievements: "",
    },
  ],
  skills: {
    technical: "",
    soft: "",
  },
  projects: [
    {
      id: createId(),
      name: "",
      description: "",
      technologies: "",
      github: "",
      liveLink: "",
    },
  ],
  experience: [
    {
      id: createId(),
      role: "",
      company: "",
      duration: "",
      description: "",
    },
  ],
  certifications: [
    {
      id: createId(),
      name: "",
      issuer: "",
      year: "",
      link: "",
    },
  ],
  social: {
    github: "",
    linkedin: "",
    portfolio: "",
    other: "",
  },
};

const templateOptions = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean layout with a contemporary look",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Simple, elegant and distraction-free",
  },
  {
    id: "professional",
    name: "Professional",
    description: "Structured layout for professional profiles",
  },
  {
    id: "dark",
    name: "Dark",
    description: "A bold dark portfolio design",
  },
];

const CustomizationPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [template, setTemplate] = useState("modern");
  const [theme, setTheme] = useState({
    color: "#2563eb",
    background: "#ffffff",
    font: "Inter",
  });
  const [activeTab, setActiveTab] = useState("personal");
  const [sections, setSections] = useState([
    "about",
    "education",
    "skills",
    "projects",
    "experience",
    "certifications",
    "social",
  ]);

  const [imageError, setImageError] = useState("");
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadPortfolio = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (!cancelled) {
          setSaveError("Please log in to edit your portfolio.");
          setIsLoadingPortfolio(false);
        }
        return;
      }

      try {
        const response = await fetch("/api/portfolios/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load portfolio.");
        }

        if (!cancelled && data.portfolio?.portfolioData) {
          const saved = data.portfolio.portfolioData;

          setPortfolio((prev) => ({
            ...prev,
            ...saved,
            personal: { ...prev.personal, ...(saved.personal || {}) },
            skills: { ...prev.skills, ...(saved.skills || {}) },
            social: { ...prev.social, ...(saved.social || {}) },
            education: Array.isArray(saved.education) ? saved.education : prev.education,
            projects: Array.isArray(saved.projects) ? saved.projects : prev.projects,
            experience: Array.isArray(saved.experience) ? saved.experience : prev.experience,
            certifications: Array.isArray(saved.certifications)
              ? saved.certifications
              : prev.certifications,
          }));

          setTemplate(data.portfolio.template || saved.template || "modern");
          setTheme((prev) => ({ ...prev, ...(data.portfolio.theme || saved.theme || {}) }));
          if (Array.isArray(saved.sections)) setSections(saved.sections);
        }
      } catch (error) {
        if (!cancelled) setSaveError(error.message || "Unable to load portfolio.");
      } finally {
        if (!cancelled) setIsLoadingPortfolio(false);
      }
    };

    loadPortfolio();
    return () => { cancelled = true; };
  }, []);

  const updatePersonal = (field, value) => {
    setPortfolio((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const updateField = (field, value) => {
    setPortfolio((prev) => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (section, field, value) => {
    setPortfolio((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const updateArrayItem = (section, id, field, value) => {
    setPortfolio((prev) => ({
      ...prev,
      [section]: prev[section].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addArrayItem = (section, item) => {
    setPortfolio((prev) => ({
      ...prev,
      [section]: [...prev[section], { id: createId(), ...item }],
    }));
  };

  const removeArrayItem = (section, id) => {
    setPortfolio((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }));
  };

  const handleProfileImage = async (event) => {
    const file = event.target.files?.[0];
    setImageError("");
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setImageError("Please log in before uploading your picture.");
      event.target.value = "";
      return;
    }

    try {
      const formData = new FormData();
      formData.append("profileImage", file);

      const response = await fetch("/api/portfolios/profile-image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Image upload failed.");
      updatePersonal("profileImage", data.imageUrl);
    } catch (error) {
      setImageError(error.message || "Unable to upload profile picture.");
    } finally {
      event.target.value = "";
    }
  };

  const addSection = (section) => {
    if (!section || sections.includes(section)) return;
    setSections((prev) => [...prev, section]);
  };

  const removeSection = (section) => {
    setSections((prev) => prev.filter((item) => item !== section));
  };

  const moveSection = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= sections.length) return;

    setSections((prev) => {
      const updated = [...prev];
      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];
      return updated;
    });
  };

  const portfolioPayload = useMemo(
    () => ({
      ...portfolio,
      template,
      theme,
      sections,
    }),
    [portfolio, template, theme, sections]
  );

  const handleNext = async () => {
    if (!portfolio.personal.name.trim()) {
      alert("Please enter your name before continuing.");
      setActiveTab("personal");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setSaveError("Your login session is missing. Please log in again.");
      return;
    }

    setIsSaving(true);
    setSaveError("");
    setSaveMessage("");

    try {
      const payload = portfolioPayload;
      const response = await fetch("/api/portfolios/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          portfolioName: `${portfolio.personal.name.trim()}'s Portfolio`,
          portfolioData: payload,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save portfolio.");

      setSaveMessage("Portfolio saved successfully.");
      navigate("/preview", {
        state: { ...location.state, portfolioData: payload },
      });
    } catch (error) {
      setSaveError(error.message || "Unable to save portfolio.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = (label, value, onChange, placeholder = "", type = "text") => (
    <label className="cc-field">
      <span>{label}</span>
      <input
        type={type}
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );

  const renderTextarea = (label, value, onChange, placeholder = "") => (
    <label className="cc-field">
      <span>{label}</span>
      <textarea
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
      />
    </label>
  );

  const renderPersonalForm = () => (
    <div className="cc-form-grid">
      <div className="cc-profile-upload">
        {portfolio.personal.profileImage ? (
          <img
            src={portfolio.personal.profileImage}
            alt="Profile preview"
            className="cc-profile-image"
          />
        ) : (
          <div className="cc-profile-placeholder">Your Photo</div>
        )}

        <div>
          <label className="cc-upload-button">
            Upload Profile Picture
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleProfileImage}
              hidden
            />
          </label>
          <p className="cc-help-text">JPG, PNG or WEBP · Maximum 5 MB</p>
          {imageError && <p className="cc-error">{imageError}</p>}
        </div>
      </div>

      {renderInput("Full Name *", portfolio.personal.name, (v) =>
        updatePersonal("name", v), "e.g. Aaqib")}
      {renderInput("Professional Title", portfolio.personal.title, (v) =>
        updatePersonal("title", v), "e.g. Software Engineer")}
      {renderInput("Email Address", portfolio.personal.email, (v) =>
        updatePersonal("email", v), "you@example.com", "email")}
      {renderInput("Phone Number", portfolio.personal.phone, (v) =>
        updatePersonal("phone", v), "+91 98765 43210")}
      {renderInput("Location", portfolio.personal.location, (v) =>
        updatePersonal("location", v), "City, Country")}
    </div>
  );

  const renderEducationForm = () => (
    <div className="cc-repeat-list">
      {portfolio.education.map((item, index) => (
        <div className="cc-repeat-card" key={item.id}>
          <div className="cc-repeat-heading">
            <h3>Education {index + 1}</h3>
            <button
              className="cc-remove-button"
              onClick={() => removeArrayItem("education", item.id)}
              type="button"
            >
              Remove
            </button>
          </div>
          {renderInput("College / University", item.college, (v) =>
            updateArrayItem("education", item.id, "college", v))}
          {renderInput("Degree / Course", item.degree, (v) =>
            updateArrayItem("education", item.id, "degree", v))}
          {renderInput("Graduation Year", item.graduationYear, (v) =>
            updateArrayItem("education", item.id, "graduationYear", v))}
          {renderTextarea("Achievements", item.achievements, (v) =>
            updateArrayItem("education", item.id, "achievements", v))}
        </div>
      ))}
      <button
        className="cc-add-button"
        type="button"
        onClick={() =>
          addArrayItem("education", {
            college: "",
            degree: "",
            graduationYear: "",
            achievements: "",
          })
        }
      >
        + Add Education
      </button>
    </div>
  );

  const renderSkillsForm = () => (
    <div className="cc-form-grid">
      {renderTextarea(
        "Technical Skills",
        portfolio.skills.technical,
        (v) => updateNestedField("skills", "technical", v),
        "React, JavaScript, Python, MySQL..."
      )}
      {renderTextarea(
        "Soft Skills",
        portfolio.skills.soft,
        (v) => updateNestedField("skills", "soft", v),
        "Communication, Leadership, Teamwork..."
      )}
      <p className="cc-help-text">
        Separate individual skills using commas.
      </p>
    </div>
  );

  const renderProjectsForm = () => (
    <div className="cc-repeat-list">
      {portfolio.projects.map((item, index) => (
        <div className="cc-repeat-card" key={item.id}>
          <div className="cc-repeat-heading">
            <h3>Project {index + 1}</h3>
            <button
              className="cc-remove-button"
              onClick={() => removeArrayItem("projects", item.id)}
              type="button"
            >
              Remove
            </button>
          </div>
          {renderInput("Project Name", item.name, (v) =>
            updateArrayItem("projects", item.id, "name", v))}
          {renderTextarea("Description", item.description, (v) =>
            updateArrayItem("projects", item.id, "description", v))}
          {renderInput("Technologies", item.technologies, (v) =>
            updateArrayItem("projects", item.id, "technologies", v),
          "React, Node.js, MySQL")}
          {renderInput("GitHub Link", item.github, (v) =>
            updateArrayItem("projects", item.id, "github", v),
          "https://github.com/username/project")}
          {renderInput("Live Project Link", item.liveLink, (v) =>
            updateArrayItem("projects", item.id, "liveLink", v),
          "https://example.com")}
        </div>
      ))}
      <button
        className="cc-add-button"
        type="button"
        onClick={() =>
          addArrayItem("projects", {
            name: "",
            description: "",
            technologies: "",
            github: "",
            liveLink: "",
          })
        }
      >
        + Add Project
      </button>
    </div>
  );

  const renderExperienceForm = () => (
    <div className="cc-repeat-list">
      {portfolio.experience.map((item, index) => (
        <div className="cc-repeat-card" key={item.id}>
          <div className="cc-repeat-heading">
            <h3>Experience {index + 1}</h3>
            <button
              className="cc-remove-button"
              onClick={() => removeArrayItem("experience", item.id)}
              type="button"
            >
              Remove
            </button>
          </div>
          {renderInput("Role / Job Title", item.role, (v) =>
            updateArrayItem("experience", item.id, "role", v))}
          {renderInput("Company / Organization", item.company, (v) =>
            updateArrayItem("experience", item.id, "company", v))}
          {renderInput("Duration", item.duration, (v) =>
            updateArrayItem("experience", item.id, "duration", v),
          "e.g. June 2026 - August 2026")}
          {renderTextarea("Responsibilities / Description", item.description, (v) =>
            updateArrayItem("experience", item.id, "description", v))}
        </div>
      ))}
      <button
        className="cc-add-button"
        type="button"
        onClick={() =>
          addArrayItem("experience", {
            role: "",
            company: "",
            duration: "",
            description: "",
          })
        }
      >
        + Add Experience
      </button>
    </div>
  );

  const renderCertificationsForm = () => (
    <div className="cc-repeat-list">
      {portfolio.certifications.map((item, index) => (
        <div className="cc-repeat-card" key={item.id}>
          <div className="cc-repeat-heading">
            <h3>Certification {index + 1}</h3>
            <button
              className="cc-remove-button"
              onClick={() => removeArrayItem("certifications", item.id)}
              type="button"
            >
              Remove
            </button>
          </div>
          {renderInput("Certificate Name", item.name, (v) =>
            updateArrayItem("certifications", item.id, "name", v))}
          {renderInput("Issuing Organization", item.issuer, (v) =>
            updateArrayItem("certifications", item.id, "issuer", v))}
          {renderInput("Year", item.year, (v) =>
            updateArrayItem("certifications", item.id, "year", v))}
          {renderInput("Certificate Link", item.link, (v) =>
            updateArrayItem("certifications", item.id, "link", v),
          "https://example.com/certificate")}
        </div>
      ))}
      <button
        className="cc-add-button"
        type="button"
        onClick={() =>
          addArrayItem("certifications", {
            name: "",
            issuer: "",
            year: "",
            link: "",
          })
        }
      >
        + Add Certification
      </button>
    </div>
  );

  const renderSocialForm = () => (
    <div className="cc-form-grid">
      {renderInput("GitHub", portfolio.social.github, (v) =>
        updateNestedField("social", "github", v), "https://github.com/username")}
      {renderInput("LinkedIn", portfolio.social.linkedin, (v) =>
        updateNestedField("social", "linkedin", v),
      "https://linkedin.com/in/username")}
      {renderInput("Personal Website", portfolio.social.portfolio, (v) =>
        updateNestedField("social", "portfolio", v), "https://example.com")}
      {renderInput("Other Profile", portfolio.social.other, (v) =>
        updateNestedField("social", "other", v), "https://example.com")}
    </div>
  );

  const renderSectionManagement = () => (
    <div className="cc-section-manager">
      <p className="cc-help-text">
        Use the arrows to change the order of sections in your portfolio.
        Remove sections you do not want to display.
      </p>

      {sections.map((section, index) => (
        <div className="cc-section-row" key={section}>
          <strong>{index + 1}. {SECTION_LABELS[section]}</strong>
          <div className="cc-section-actions">
            <button
              type="button"
              onClick={() => moveSection(index, -1)}
              disabled={index === 0}
              aria-label={`Move ${SECTION_LABELS[section]} up`}
            >
              ↑
            </button>
            <button
              type="button"
              onClick={() => moveSection(index, 1)}
              disabled={index === sections.length - 1}
              aria-label={`Move ${SECTION_LABELS[section]} down`}
            >
              ↓
            </button>
            <button
              type="button"
              className="cc-remove-button"
              onClick={() => removeSection(section)}
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <label className="cc-field cc-add-section">
        <span>Add a section</span>
        <select
          value=""
          onChange={(event) => addSection(event.target.value)}
        >
          <option value="">Choose a section</option>
          {SECTION_OPTIONS.filter((item) => !sections.includes(item)).map(
            (item) => (
              <option value={item} key={item}>
                {SECTION_LABELS[item]}
              </option>
            )
          )}
        </select>
      </label>
    </div>
  );

  const renderAppearanceForm = () => (
    <div className="cc-form-grid">
      <div className="cc-template-grid">
        {templateOptions.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`cc-template-card ${
              template === item.id ? "selected" : ""
            }`}
            onClick={() => setTemplate(item.id)}
          >
            <span className={`cc-template-swatch ${item.id}`}>
              <span />
              <span />
              <span />
            </span>
            <strong>{item.name}</strong>
            <small>{item.description}</small>
          </button>
        ))}
      </div>

      <label className="cc-field">
        <span>Accent Color</span>
        <input
          type="color"
          value={theme.color}
          onChange={(event) =>
            setTheme((prev) => ({ ...prev, color: event.target.value }))
          }
        />
      </label>

      <label className="cc-field">
        <span>Background Color</span>
        <input
          type="color"
          value={theme.background}
          onChange={(event) =>
            setTheme((prev) => ({ ...prev, background: event.target.value }))
          }
        />
      </label>

      <label className="cc-field">
        <span>Font Family</span>
        <select
          value={theme.font}
          onChange={(event) =>
            setTheme((prev) => ({ ...prev, font: event.target.value }))
          }
        >
          <option value="Inter">Inter</option>
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
          <option value="Trebuchet MS">Trebuchet MS</option>
        </select>
      </label>
    </div>
  );

  const renderActiveForm = () => {
    switch (activeTab) {
      case "personal":
        return renderPersonalForm();
      case "about":
        return renderTextarea(
          "Introduce Yourself",
          portfolio.about,
          (v) => updateField("about", v),
          "Write a short introduction about your background, interests and goals..."
        );
      case "education":
        return renderEducationForm();
      case "skills":
        return renderSkillsForm();
      case "projects":
        return renderProjectsForm();
      case "experience":
        return renderExperienceForm();
      case "certifications":
        return renderCertificationsForm();
      case "social":
        return renderSocialForm();
      case "appearance":
        return renderAppearanceForm();
      case "manage":
        return renderSectionManagement();
      default:
        return null;
    }
  };

  const previewSections = () => (
    <>
      {sections.map((section) => {
        if (section === "about" && portfolio.about.trim()) {
          return (
            <section className="cc-preview-section" key={section}>
              <h3>About Me</h3>
              <p>{portfolio.about}</p>
            </section>
          );
        }

        if (section === "education") {
          const items = portfolio.education.filter(
            (item) => item.college || item.degree
          );
          if (!items.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Education</h3>
              {items.map((item) => (
                <div className="cc-preview-item" key={item.id}>
                  <strong>{item.degree || "Degree"}</strong>
                  <p>{item.college}</p>
                  <small>{item.graduationYear}</small>
                  {item.achievements && <p>{item.achievements}</p>}
                </div>
              ))}
            </section>
          );
        }

        if (section === "skills") {
          const technical = portfolio.skills.technical
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
          const soft = portfolio.skills.soft
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
          if (!technical.length && !soft.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Skills</h3>
              {technical.length > 0 && (
                <p><strong>Technical: </strong>{technical.join(" · ")}</p>
              )}
              {soft.length > 0 && (
                <p><strong>Soft Skills: </strong>{soft.join(" · ")}</p>
              )}
            </section>
          );
        }

        if (section === "projects") {
          const items = portfolio.projects.filter(
            (item) => item.name || item.description
          );
          if (!items.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Projects</h3>
              {items.map((item) => (
                <div className="cc-preview-item" key={item.id}>
                  <strong>{item.name || "Project"}</strong>
                  <p>{item.description}</p>
                  {item.technologies && <small>{item.technologies}</small>}
                  <div className="cc-preview-links">
                    {item.github && (
                      <a href={item.github} target="_blank" rel="noreferrer">
                        GitHub
                      </a>
                    )}
                    {item.liveLink && (
                      <a href={item.liveLink} target="_blank" rel="noreferrer">
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </section>
          );
        }

        if (section === "experience") {
          const items = portfolio.experience.filter(
            (item) => item.role || item.company
          );
          if (!items.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Experience</h3>
              {items.map((item) => (
                <div className="cc-preview-item" key={item.id}>
                  <strong>{item.role}</strong>
                  <p>{item.company}</p>
                  <small>{item.duration}</small>
                  <p>{item.description}</p>
                </div>
              ))}
            </section>
          );
        }

        if (section === "certifications") {
          const items = portfolio.certifications.filter(
            (item) => item.name
          );
          if (!items.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Certifications</h3>
              {items.map((item) => (
                <div className="cc-preview-item" key={item.id}>
                  <strong>{item.name}</strong>
                  <p>{item.issuer} {item.year && `· ${item.year}`}</p>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer">
                      View Certificate
                    </a>
                  )}
                </div>
              ))}
            </section>
          );
        }

        if (section === "social") {
          const links = Object.entries(portfolio.social).filter(
            ([, value]) => value.trim()
          );
          if (!links.length) return null;
          return (
            <section className="cc-preview-section" key={section}>
              <h3>Find Me Online</h3>
              <div className="cc-preview-links">
                {links.map(([key, value]) => (
                  <a href={value} target="_blank" rel="noreferrer" key={key}>
                    {key === "portfolio"
                      ? "Website"
                      : key.charAt(0).toUpperCase() + key.slice(1)}
                  </a>
                ))}
              </div>
            </section>
          );
        }

        return null;
      })}
    </>
  );

  const previewStyle = {
    "--portfolio-accent": theme.color,
    "--portfolio-font": theme.font,
    backgroundColor: template === "dark" ? "#171923" : theme.background,
    color: template === "dark" ? "#f7f7f7" : "#242424",
  };

  return (
    <div className="cc-customization-page">
      
<header className="cc-topbar">
  <div className="cc-topbar-brand">
    <span className="cc-brand-mark">CC</span>
    <strong>CareerCanvas</strong>
    <span className="cc-topbar-divider">/</span>
    <span>Portfolio Studio</span>
  </div>

  <div className="cc-topbar-actions">
    <button
      type="button"
      className="cc-home-button"
      onClick={() => navigate("/homepage2")}
    >
      <span>⌂</span> Home
    </button>

    <button
      className="cc-next-button"
      onClick={handleNext}
      disabled={isSaving || isLoadingPortfolio}
    >
      {isSaving ? "Saving Portfolio..." : "Continue to Preview →"}
    </button>
  </div>
</header>


      <main className="cc-workspace">
        {isLoadingPortfolio && (
          <div className="cc-status-message">Loading your saved portfolio...</div>
        )}
        {saveError && (
          <div className="cc-error-banner" role="alert">{saveError}</div>
        )}
        {saveMessage && (
          <div className="cc-success-banner" role="status">{saveMessage}</div>
        )}
        <div className="cc-page-heading">
          <div>
            <p className="cc-eyebrow">YOUR PERSONAL BRAND</p>
            <h1>Customize Your Portfolio</h1>
            <p>Build a portfolio that presents your skills and work.</p>
          </div>
          <span className="cc-stage-label">Stage 1 · Editor</span>
        </div>

        <div className="cc-editor-layout">
          <section className="cc-editor-panel">
            <div className="cc-editor-tabs">
              {[
                ["personal", "Personal Info"],
                ["about", "About Me"],
                ["education", "Education"],
                ["skills", "Skills"],
                ["projects", "Projects"],
                ["experience", "Experience"],
                ["certifications", "Certifications"],
                ["social", "Social Links"],
                ["appearance", "Appearance"],
                ["manage", "Manage Sections"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={activeTab === id ? "active" : ""}
                  onClick={() => setActiveTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="cc-editor-content">
              <div className="cc-editor-content-heading">
                <h2>
                  {activeTab === "personal"
                    ? "Personal Information"
                    : activeTab === "manage"
                    ? "Section Management"
                    : activeTab === "appearance"
                    ? "Portfolio Appearance"
                    : activeTab === "about"
                    ? "About Me"
                    : SECTION_LABELS[activeTab] || "Portfolio Details"}
                </h2>
                <span>Changes appear in the preview</span>
              </div>
              {renderActiveForm()}
            </div>
          </section>

          <aside className="cc-preview-panel">
            <div className="cc-preview-heading">
              <div>
                <p className="cc-eyebrow">LIVE PREVIEW</p>
                <h2>Your Portfolio</h2>
              </div>
              <span className="cc-live-indicator">● Live</span>
            </div>

            <div
              className={`cc-portfolio-preview template-${template}`}
              style={previewStyle}
            >
              <div className="cc-preview-hero">
                {portfolio.personal.profileImage && (
                  <img
                    src={portfolio.personal.profileImage}
                    alt="Profile"
                    className="cc-preview-avatar"
                  />
                )}
                <h2>{portfolio.personal.name || "Your Name"}</h2>
                <h4>{portfolio.personal.title || "Your Professional Title"}</h4>
                <div className="cc-preview-contact">
                  {portfolio.personal.email && <span>{portfolio.personal.email}</span>}
                  {portfolio.personal.phone && <span>{portfolio.personal.phone}</span>}
                  {portfolio.personal.location && <span>{portfolio.personal.location}</span>}
                </div>
              </div>

              <div className="cc-preview-body">{previewSections()}</div>
            </div>
          </aside>
        </div>

        <footer className="cc-bottom-actions">
          <p>Your portfolio is saved to your CareerCanvas account.</p>
          <button
            className="cc-next-button"
            onClick={handleNext}
            disabled={isSaving || isLoadingPortfolio}
          >
            {isSaving ? "Saving Portfolio..." : "Next: Preview Portfolio →"}
          </button>
        </footer>
      </main>
    </div>
  );
};

export default CustomizationPage;
