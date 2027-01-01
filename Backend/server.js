
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
require("dotenv").config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
}));

app.use(express.json());

// =====================================
// DATABASE CONNECTION
// =====================================

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// =====================================
// FILE STORAGE CONFIGURATION
// =====================================

const UPLOAD_DIR = path.join(__dirname, "uploads", "resumes");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedExtensions = [".pdf", ".docx"];

    if (!allowedExtensions.includes(extension)) {
      return cb(new Error("Only PDF and DOCX files are allowed."));
    }

    cb(null, true);
  },
});


// =====================================
// PORTFOLIO PROFILE IMAGE STORAGE
// =====================================

const PROFILE_UPLOAD_DIR = path.join(__dirname, "uploads", "profile-images");
fs.mkdirSync(PROFILE_UPLOAD_DIR, { recursive: true });

const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PROFILE_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const profileUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedMimeTypes.includes(file.mimetype) ||
        !allowedExtensions.includes(extension)) {
      return cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
    cb(null, true);
  },
});

app.use("/uploads/profile-images", express.static(PROFILE_UPLOAD_DIR));

// =====================================
// AUTHENTICATION
// =====================================

function generateToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
  }

  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }
}

// =====================================
// GENERAL ROUTES
// =====================================

app.get("/", (req, res) => {
  res.send("CareerCanvas API is running...");
});

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      success: true,
      message: "Backend and MySQL are connected.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// =====================================
// REGISTER
// =====================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3 || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Username must have 3 characters and password 8 characters minimum.",
      });
    }

    const [existing] = await db.execute(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [cleanUsername, cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [cleanUsername, cleanEmail, hashedPassword]
    );

    const user = {
      id: result.insertId,
      username: cleanUsername,
      email: cleanEmail,
    };

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token: generateToken(user),
      user,
    });

  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
});

// =====================================
// LOGIN
// =====================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const identifier = username.trim();

    const [users] = await db.execute(
      "SELECT id, username, email, password FROM users WHERE username = ? OR email = ?",
      [identifier, identifier.toLowerCase()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const user = users[0];

    const matches = await bcrypt.compare(password, user.password);

    if (!matches) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const safeUser = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    res.json({
      success: true,
      message: "Login successful.",
      token: generateToken(safeUser),
      user: safeUser,
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
});

// =====================================
// VERIFY USER
// =====================================

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const [users] = await db.execute(
      "SELECT id, username, email FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.json({
      success: true,
      user: users[0],
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to verify user.",
    });
  }
});

// =====================================
// UPLOAD RESUME
// =====================================

app.post(
  "/api/resumes/upload",
  authenticateToken,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a resume.",
        });
      }

      const [result] = await db.execute(
        `INSERT INTO resumes
        (user_id, filename, filepath, parsed_data)
        VALUES (?, ?, ?, NULL)`,
        [
          req.user.id,
          req.file.originalname,
          req.file.path,
        ]
      );

      res.status(201).json({
        success: true,
        message: "Resume uploaded successfully.",
        resume: {
          id: result.insertId,
          filename: req.file.originalname,
          created_at: new Date(),
        },
      });

    } catch (error) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }

      console.error("Resume upload error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to save resume.",
      });
    }
  }
);

// =====================================
// GET ALL USER RESUMES
// =====================================

app.get("/api/resumes", authenticateToken, async (req, res) => {
  try {
    const [resumes] = await db.execute(
      `SELECT id, filename, created_at
       FROM resumes
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      resumes,
    });

  } catch (error) {
    console.error("Fetch resumes error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch resumes.",
    });
  }
});

// =====================================
// PREVIEW RESUME (PDF)
// =====================================

app.get(
  "/api/resumes/:id/preview",
  authenticateToken,
  async (req, res) => {
    try {
      const [rows] = await db.execute(
        "SELECT filename, filepath FROM resumes WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Resume not found.",
        });
      }

      const resume = rows[0];

      if (path.extname(resume.filename).toLowerCase() !== ".pdf") {
        return res.status(415).json({
          success: false,
          message: "Browser preview is currently available for PDF files only.",
        });
      }

      if (!resume.filepath || !fs.existsSync(resume.filepath)) {
        return res.status(404).json({
          success: false,
          message: "Resume file is missing from storage.",
        });
      }

      res.type("application/pdf");
      res.setHeader("Content-Disposition", "inline");

      res.sendFile(path.resolve(resume.filepath));

    } catch (error) {
      console.error("Preview error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to preview resume.",
      });
    }
  }
);

// =====================================
// DOWNLOAD RESUME
// =====================================

app.get(
  "/api/resumes/:id/download",
  authenticateToken,
  async (req, res) => {
    try {
      const [rows] = await db.execute(
        "SELECT filename, filepath FROM resumes WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Resume not found.",
        });
      }

      const resume = rows[0];

      if (!resume.filepath || !fs.existsSync(resume.filepath)) {
        return res.status(404).json({
          success: false,
          message: "Resume file is missing.",
        });
      }

      res.download(resume.filepath, path.basename(resume.filename));

    } catch (error) {
      console.error("Download error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to download resume.",
      });
    }
  }
);

// =====================================
// REPLACE RESUME
// =====================================

app.put(
  "/api/resumes/:id/replace",
  authenticateToken,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Select a replacement file.",
        });
      }

      const [rows] = await db.execute(
        "SELECT filepath FROM resumes WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
      );

      if (rows.length === 0) {
        fs.unlink(req.file.path, () => {});

        return res.status(404).json({
          success: false,
          message: "Resume not found.",
        });
      }

      const oldPath = rows[0].filepath;

      await db.execute(
        `UPDATE resumes
         SET filename = ?, filepath = ?, parsed_data = NULL,
             created_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
        [
          req.file.originalname,
          req.file.path,
          req.params.id,
          req.user.id,
        ]
      );

      if (oldPath && fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }

      res.json({
        success: true,
        message: "Resume replaced successfully.",
      });

    } catch (error) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }

      console.error("Replace error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to replace resume.",
      });
    }
  }
);

// =====================================
// DELETE RESUME
// =====================================

app.delete(
  "/api/resumes/:id",
  authenticateToken,
  async (req, res) => {
    try {
      const [rows] = await db.execute(
        "SELECT filepath FROM resumes WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Resume not found.",
        });
      }

      const filePath = rows[0].filepath;

      await db.execute(
        "DELETE FROM resumes WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
      );

      if (filePath && fs.existsSync(filePath)) {
        fs.unlink(filePath, () => {});
      }

      res.json({
        success: true,
        message: "Resume deleted successfully.",
      });

    } catch (error) {
      console.error("Delete resume error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to delete resume.",
      });
    }
  }
);


// =====================================
// PORTFOLIO API
// =====================================

app.get("/api/portfolios/me", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, portfolio_name, template, theme,
              portfolio_data, profile_image, created_at, updated_at
       FROM portfolios WHERE user_id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.json({ success: true, portfolio: null });
    }

    const row = rows[0];
    const parseJson = (value, fallback) => {
      if (value == null) return fallback;
      if (typeof value === "object") return value;
      try { return JSON.parse(value); } catch { return fallback; }
    };

    const theme = parseJson(row.theme, {});
    const portfolioData = parseJson(row.portfolio_data, {});

    res.json({
      success: true,
      portfolio: {
        id: row.id,
        portfolioName: row.portfolio_name,
        template: row.template,
        theme,
        portfolioData: {
          ...portfolioData,
          template: row.template,
          theme,
          personal: {
            ...(portfolioData.personal || {}),
            profileImage: row.profile_image ||
              portfolioData.personal?.profileImage || "",
          },
        },
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    });
  } catch (error) {
    console.error("Get portfolio error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch portfolio.",
    });
  }
});

app.put("/api/portfolios/me", authenticateToken, async (req, res) => {
  try {
    const { portfolioData, portfolioName } = req.body;

    if (!portfolioData || typeof portfolioData !== "object" ||
        Array.isArray(portfolioData)) {
      return res.status(400).json({
        success: false,
        message: "Valid portfolio data is required.",
      });
    }

    if (typeof portfolioData.personal?.name !== "string" ||
        !portfolioData.personal.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide your name before saving.",
      });
    }

    const allowedTemplates = ["modern", "minimal", "professional", "dark"];
    const template = allowedTemplates.includes(portfolioData.template)
      ? portfolioData.template : "modern";

    const theme = portfolioData.theme &&
      typeof portfolioData.theme === "object" &&
      !Array.isArray(portfolioData.theme) ? portfolioData.theme : {};

    const profileImage = typeof portfolioData.personal.profileImage === "string"
      ? portfolioData.personal.profileImage : "";

    if (profileImage &&
        !profileImage.startsWith("/uploads/profile-images/")) {
      return res.status(400).json({
        success: false,
        message: "Please upload your profile picture using the image uploader.",
      });
    }

    const safePortfolioName =
      typeof portfolioName === "string" && portfolioName.trim()
        ? portfolioName.trim().slice(0, 150)
        : "My Portfolio";

    await db.execute(
      `INSERT INTO portfolios
        (user_id, portfolio_name, template, theme, portfolio_data, profile_image)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        portfolio_name = VALUES(portfolio_name),
        template = VALUES(template),
        theme = VALUES(theme),
        portfolio_data = VALUES(portfolio_data),
        profile_image = VALUES(profile_image),
        updated_at = CURRENT_TIMESTAMP`,
      [
        req.user.id,
        safePortfolioName,
        template,
        JSON.stringify(theme),
        JSON.stringify(portfolioData),
        profileImage || null,
      ]
    );

    res.json({
      success: true,
      message: "Portfolio saved successfully.",
    });
  } catch (error) {
    console.error("Save portfolio error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to save portfolio.",
    });
  }
});

app.post(
  "/api/portfolios/profile-image",
  authenticateToken,
  profileUpload.single("profileImage"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a profile picture.",
        });
      }

      res.status(201).json({
        success: true,
        message: "Profile picture uploaded successfully.",
        imageUrl: `/uploads/profile-images/${req.file.filename}`,
      });
    } catch (error) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlink(req.file.path, () => {});
      }
      console.error("Profile image upload error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to upload profile picture.",
      });
    }
  }
);

// =====================================
// MULTER ERROR HANDLING
// =====================================

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Uploaded file exceeds the allowed size limit."
      : error.message;

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "File upload failed.",
    });
  }

  next();
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  try {
    const connection = await db.getConnection();
    console.log("Connected to MySQL");
    connection.release();
  } catch (error) {
    console.error("Database connection failed:", error.message);
  }
});
