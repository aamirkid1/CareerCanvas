# CareerCanvas – Resume & Portfolio Builder

CareerCanvas is a full-stack web application that allows users to create, customize, preview, and export professional portfolios. It provides an integrated platform where users can manage their professional information, upload profile images, select portfolio templates, customize designs, and generate a personalized portfolio.

The project follows a client-server architecture with a React-based frontend, Node.js and Express.js backend, and MySQL relational database.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [Database Design](#database-design)
- [API Architecture](#api-architecture)
- [Authentication and Security](#authentication-and-security)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Future Enhancements](#future-enhancements)

---

## Project Overview

CareerCanvas simplifies the process of building a professional online presence. Users can enter their personal, academic, technical, and professional details and transform them into a structured portfolio.

The application separates frontend presentation, backend business logic, and database operations to maintain modularity and scalability.

## Key Features

- **User Authentication:** User registration and login functionality.
- **Dashboard:** Access and manage portfolio-related activities.
- **Resume Upload:** Upload and manage resume documents.
- **Portfolio Customization:** Add and edit personal and professional information.
- **Profile Image Upload:** Upload a profile picture for the portfolio.
- **Customizable Templates:** Select different portfolio layouts and designs.
- **Theme Customization:** Customize portfolio appearance, including theme colors and fonts.
- **Section Management:** Organize portfolio sections such as About, Education, Skills, Projects, Experience, Certifications, and Social Links.
- **Live Portfolio Preview:** Preview portfolio changes before exporting.
- **PDF Export:** Generate a downloadable PDF version of the portfolio.
- **Persistent Storage:** Save and update portfolio information using MySQL.

---

## System Architecture

CareerCanvas follows a three-tier client-server architecture.

```text
                 USER
                   |
                   v
        +----------------------+
        |    FRONTEND LAYER    |
        |                      |
        |   React.js + Vite    |
        |   Tailwind CSS       |
        |   React Router       |
        |   Axios              |
        +----------------------+
                   |
             HTTP / REST API
                   |
                   v
        +----------------------+
        |    BACKEND LAYER     |
        |                      |
        |    Node.js           |
        |    Express.js        |
        |    JWT Authentication|
        |    Multer            |
        +----------------------+
                   |
          +--------+--------+
          |                 |
          v                 v
 +----------------+  +----------------+
 |  MySQL Database|  | File Storage   |
 |                |  |                |
 | User Records   |  | Resume Files   |
 | Portfolio Data |  | Profile Images |
 +----------------+  +----------------+
```

### Architecture Components

**1. Presentation Layer – Frontend**

The frontend provides the user interface and handles user interactions.

Responsibilities:
- Display login and registration pages.
- Manage dashboard navigation.
- Collect portfolio information through forms.
- Handle template and theme customization.
- Display live portfolio previews.
- Communicate with backend APIs using Axios.

**2. Application Layer – Backend**

The backend manages application logic, authentication, file uploads, and database communication.

Responsibilities:
- Handle HTTP requests through Express.js.
- Authenticate users using JSON Web Tokens.
- Process registration and login requests.
- Validate and process portfolio data.
- Handle resume and profile image uploads using Multer.
- Perform database operations using MySQL.

**3. Data Layer – MySQL**

MySQL provides persistent relational data storage.

Responsibilities:
- Store user account information.
- Store portfolio information.
- Maintain relationships between users and their portfolios.
- Support portfolio creation and updates.

**4. File Storage Layer**

Uploaded files are handled separately from relational database records.

- Resume documents are managed through the backend upload functionality.
- Profile images are stored in the backend uploads directory.
- File paths can be referenced by portfolio data.

---

## Technology Stack

### Frontend Technologies

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Frontend development and build tooling |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive UI |
| React Router | Client-side navigation and routing |
| Axios | HTTP communication with backend APIs |

### Backend Technologies

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime environment |
| Express.js | Backend web framework |
| MySQL2 | MySQL database connectivity |
| JWT | Authentication and authorization |
| bcryptjs | Password hashing |
| Multer | File upload handling |
| CORS | Cross-origin resource sharing |
| dotenv | Environment variable management |

### Database

**MySQL**

MySQL is used as the relational database management system for storing user and portfolio information.

### Development Tools

- Visual Studio Code
- Git and GitHub
- npm
- Postman (API testing)
- MySQL Workbench / MySQL client

---

## Project Structure

```text
CareerCanvas/
│
├── Backend/
│   ├── uploads/
│   │   └── profile-images/
│   │
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── Frontend/
│   ├── node_modules/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── homePage1.jsx
│   │   ├── homePage2.jsx
│   │   ├── loginpage.jsx
│   │   ├── resumeUploadPage.jsx
│   │   ├── customizationPage.jsx
│   │   ├── portfolioPreviewPage.jsx
│   │   ├── exportPage.jsx
│   │   ├── PortfolioDocument.jsx
│   │   └── PortfolioDocument.css
│   │
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

*Note: The structure above describes the main project organization. Additional files and components may exist in the actual implementation.*

---

## Application Workflow

The application follows this general workflow:

```text
        START
          |
          v
    User Registration
          |
          v
       User Login
          |
          v
       Dashboard
          |
          v
     Resume Upload
          |
          v
 Portfolio Customization
          |
          v
  Enter Personal Details
          |
          v
 Add Education, Skills,
 Projects and Experience
          |
          v
 Select Template and Theme
          |
          v
    Save Portfolio
          |
          v
   Live Portfolio Preview
          |
          v
     Export Portfolio
          |
          v
         END
```

---

## Database Design

The application uses a MySQL database named:

`career_canvas`

The database stores user information and portfolio data.

### Main Database Entities

**1. Users**

Stores registered user account information.

Typical attributes:
- User ID
- Name
- Email
- Password hash
- Account creation timestamp

**2. Portfolios**

Stores portfolio information associated with users.

Typical attributes:
- Portfolio ID
- User ID
- Portfolio name
- Portfolio data
- Template information
- Profile image path
- Creation and update timestamps

### Relationship

A user is associated with their portfolio through the `user_id` field.

```text
+------------------+
|      USERS       |
+------------------+
| user_id (PK)     |
| name             |
| email            |
| password         |
+------------------+
         |
         | 1
         |
         | 1
         |
+------------------+
|    PORTFOLIOS    |
+------------------+
| portfolio_id(PK) |
| user_id (FK)     |
| portfolio_name   |
| portfolio_data   |
| template         |
| profile_image    |
+------------------+
```

*The diagram represents the main logical relationship; refer to the actual SQL schema for exact column definitions and constraints.*

---

## API Architecture

The backend exposes REST API endpoints for communication with the frontend.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve authenticated user information |

### Portfolio APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/portfolios/me` | Retrieve the current user's portfolio |
| PUT | `/api/portfolios/me` | Create or update the current user's portfolio |
| POST | `/api/portfolios/profile-image` | Upload a portfolio profile image |

The API routes use authentication where required to ensure that users can access and modify their own portfolio information.

---

## Authentication and Security

CareerCanvas uses JWT-based authentication.

The authentication process:

1. A user submits their login credentials.
2. The backend verifies the credentials.
3. The password is stored as a hash using bcryptjs.
4. A JWT is issued after successful authentication.
5. The frontend stores the authentication token.
6. Protected requests send the token to the backend.
7. The backend verifies the token before allowing access to protected resources.

Additional security practices include:

- Environment variables for sensitive configuration.
- Password hashing.
- Authentication checks on protected routes.
- CORS configuration.
- Git exclusion of environment files and uploaded private content.

---

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- MySQL Server
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/aamirkid1/CareerCanvas.git
cd CareerCanvas
```

### 2. Set Up the Backend

```bash
cd Backend
npm install
```

Create a `.env` file in the Backend directory and configure the required environment variables.

### 3. Set Up the Database

Create a MySQL database named:

```sql
CREATE DATABASE career_canvas;
```

Create the required tables using the project's database schema.

### 4. Start the Backend

```bash
npm start
```

If your backend uses a different development script, use the corresponding script from `Backend/package.json`.

### 5. Set Up the Frontend

Open a separate terminal:

```bash
cd Frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

The frontend is configured to run at:

```text
http://localhost:5173
```

The backend is configured to run at:

```text
http://localhost:5000
```

---

## Environment Variables

Create a `.env` file inside the Backend directory.

Example configuration:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=career_canvas

JWT_SECRET=your_secure_jwt_secret
```

*Use the exact variable names expected by your backend source code. Never commit actual credentials or secret keys to GitHub.*

---

## Future Enhancements

Potential improvements for future versions include:

- AI-powered resume analysis and suggestions.
- AI-assisted portfolio content generation.
- More professional portfolio templates.
- Public portfolio publishing and custom shareable URLs.
- Portfolio visibility controls.
- Advanced PDF and standalone HTML export.
- Cloud-based file storage.
- Portfolio analytics and visitor tracking.
- Deployment to a production hosting environment.

---

## Author

** Mohd Aaqib**

B.Tech – Computer Engineering  
Honours in Artificial Intelligence and Machine Learning

