# TaskFlow – Project & Task Management System

TaskFlow is a full-stack MERN (MongoDB, Express.js, React, Node.js) project and task management web application built for organizing multiple projects, managing tasks with priorities and deadlines, and tracking live progress through an interactive dashboard.

---

## Problem Statement

Individuals and small teams managing multiple initiatives often struggle with scattered notes, unclear task priorities, and no centralized way to track project completion. **TaskFlow** solves this by providing a secure, user-isolated workspace where each registered user can create projects, break them down into prioritized tasks, filter and sort deliverables, and monitor real-time completion metrics backed by MongoDB.

---

## Features

- **Secure User Authentication**: Registration, login, bcrypt password hashing (`bcryptjs`), JWT-based stateless sessions, profile updates, and protected frontend/backend routes.
- **Strict User Data Isolation**: Ownership verification on every Project and Task API endpoint ensures users can only access and modify their own resources.
- **Interactive Analytics Dashboard**: Live MongoDB aggregations displaying total projects, total tasks, completed/in-progress/pending counts, completion percentage, status visualization, priority distribution, and recent projects/tasks.
- **Project Management (CRUD)**: Create, list, search, filter by status, view details, edit, and delete projects (cascading cleanup of associated tasks), with automatic task-based progress bars.
- **Task Management (CRUD)**: Create, view details modal, edit, delete, inline status updates (`To Do`, `In Progress`, `Completed`), priority tagging (`Low`, `Medium`, `High`), search by title, filter by status/priority/project, and sort by due date.
- **Modern Responsive SaaS UI**: Mobile-friendly collapsible sidebar, top action bar, toast notifications (`react-hot-toast`), loading spinners, empty states, and confirmation modals before destructive deletes.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React.js (Vite), React Router DOM |
| Styling & Icons | Tailwind CSS, Lucide React |
| Notifications & HTTP | React Hot Toast, Axios (with JWT interceptors) |
| Backend | Node.js, Express.js |
| Database & ODM | MongoDB, Mongoose |
| Auth & Security | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| Testing | Jest, Supertest, `mongodb-memory-server` |
| Language | JavaScript (ES6+ / CommonJS, no TypeScript) |

---

## Application Architecture

TaskFlow follows a decoupled client–server **MVC-style** architecture:

```text
+-----------------------------------+          HTTP / JSON + JWT Bearer          +-----------------------------------+
|         React + Vite SPA          |  --------------------------------------->  |       Express.js REST API         |
|  - Pages & Reusable Components    |                                            |  - Routes (auth/projects/tasks)   |
|  - AuthContext (Session State)    |  <---------------------------------------  |  - JWT Auth & Error Middleware    |
|  - Axios Instance + Interceptors  |            JSON Responses / Errors         |  - MVC Controllers                |
+-----------------------------------+                                            +-----------------------------------+
                                                                                                   |
                                                                                                   v
                                                                                 +-----------------------------------+
                                                                                 |       MongoDB + Mongoose ODM      |
                                                                                 |  - User, Project, Task Schemas    |
                                                                                 |  - Aggregations & Ownership Refs  |
                                                                                 +-----------------------------------+
```

---

## Folder Structure

```text
Frigga/
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       ├── project-details.png
│       ├── projects.png
│       └── tasks.png
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── api/
│       │   ├── authApi.js
│       │   ├── axios.js
│       │   ├── dashboardApi.js
│       │   ├── projectApi.js
│       │   └── taskApi.js
│       ├── components/
│       │   ├── common/
│       │   │   ├── ConfirmModal.jsx
│       │   │   ├── EmptyState.jsx
│       │   │   ├── Loader.jsx
│       │   │   ├── PriorityBadge.jsx
│       │   │   ├── ProtectedRoute.jsx
│       │   │   ├── PublicRoute.jsx
│       │   │   └── StatusBadge.jsx
│       │   ├── dashboard/
│       │   │   ├── DistributionBars.jsx
│       │   │   └── StatCard.jsx
│       │   ├── layout/
│       │   │   ├── AppLayout.jsx
│       │   │   ├── Sidebar.jsx
│       │   │   └── Topbar.jsx
│       │   ├── projects/
│       │   │   └── ProjectCard.jsx
│       │   └── tasks/
│       │       ├── TaskCard.jsx
│       │       └── TaskDetailModal.jsx
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── DashboardPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── NotFoundPage.jsx
│       │   ├── ProfilePage.jsx
│       │   ├── ProjectDetailsPage.jsx
│       │   ├── ProjectFormPage.jsx
│       │   ├── ProjectsPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── TaskFormPage.jsx
│       │   └── TasksPage.jsx
│       ├── utils/
│       │   └── formatDate.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── app.js                   # Express app, middleware & route mounting
    ├── server.js                # Environment loading, DB connect & server listen
    ├── jest.config.js
    ├── package.json
    ├── config/
    │   └── db.js                # Mongoose connection setup
    ├── controllers/
    │   ├── authController.js
    │   ├── dashboardController.js
    │   ├── projectController.js
    │   └── taskController.js
    ├── middleware/
    │   ├── authMiddleware.js    # JWT verification (`protect`)
    │   └── errorMiddleware.js   # 404 & centralized error normalizer
    ├── models/
    │   ├── Project.js
    │   ├── Task.js
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── dashboardRoutes.js
    │   ├── projectRoutes.js
    │   └── taskRoutes.js
    ├── tests/
    │   ├── auth.test.js
    │   ├── projects.test.js
    │   ├── setup.js
    │   └── tasksAndDashboard.test.js
    └── utils/
        ├── AppError.js
        ├── generateToken.js
        └── helpers.js
```

---

## Database Design

### 1. `User`
| Field | Type | Validation / Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–60 chars |
| `email` | String | Required, unique, lowercase, email regex |
| `password` | String | Required, min 6 chars, hashed via `bcryptjs` pre-save hook, `select: false` |
| `createdAt`, `updatedAt` | Date | Managed via Mongoose `timestamps: true` |

### 2. `Project`
| Field | Type | Validation / Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed, 2–100 chars |
| `description` | String | Optional, max 1000 chars |
| `startDate` | Date | Required |
| `dueDate` | Date | Required, validated `>= startDate` |
| `status` | String | Enum: `Planning`, `Active`, `On Hold`, `Completed` (default `Active`) |
| `user` | ObjectId (`User`) | Required, indexed |
| `createdAt`, `updatedAt` | Date | Managed via Mongoose `timestamps: true` |

### 3. `Task`
| Field | Type | Validation / Notes |
| --- | --- | --- |
| `title` | String | Required, trimmed, 2–150 chars |
| `description` | String | Optional, max 1000 chars |
| `project` | ObjectId (`Project`) | Required, indexed |
| `priority` | String | Enum: `Low`, `Medium`, `High` (default `Medium`) |
| `status` | String | Enum: `To Do`, `In Progress`, `Completed` (default `To Do`) |
| `dueDate` | Date | Required |
| `user` | ObjectId (`User`) | Required, indexed |
| `createdAt`, `updatedAt` | Date | Managed via Mongoose `timestamps: true` |

---

## API Documentation

All protected endpoints require the header:
`Authorization: Bearer <your_jwt_token>`

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify backend availability |

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`) and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user's profile |
| `PUT` | `/api/auth/me` | Private | Update user name and/or password |

### Projects
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/projects` | Private | List user projects with task progress (`?status=&search=`) |
| `POST` | `/api/projects` | Private | Create project (`name`, `description`, `startDate`, `dueDate`, `status`) |
| `GET` | `/api/projects/:id` | Private | Get project details, tasks, and progress |
| `PUT` | `/api/projects/:id` | Private | Update owned project |
| `DELETE` | `/api/projects/:id` | Private | Delete owned project and its tasks |

### Tasks
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Private | List user tasks (`?status=&priority=&project=&search=&sort=dueDate_asc\|dueDate_desc\|newest`) |
| `POST` | `/api/tasks` | Private | Create task under an owned project |
| `GET` | `/api/tasks/:id` | Private | Get task details |
| `PUT` | `/api/tasks/:id` | Private | Update owned task (details, status, priority, dueDate) |
| `DELETE` | `/api/tasks/:id` | Private | Delete owned task |

### Dashboard
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Private | Live MongoDB counts, completion %, status/priority distributions, and recent items |

---

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB**: Local MongoDB Community Server running on `mongodb://127.0.0.1:27017` (or Docker: `docker run -d -p 27017:27017 --name taskflow-mongo mongo:7`, or a MongoDB Atlas connection string in `MONGO_URI`).

### 1. Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```
*(On Windows PowerShell if `npm.ps1` execution policy is restricted, run `npm.cmd` instead of `npm`.)*

### 2. Start Local MongoDB
- **Windows Service**: Start the **MongoDB Server** service via Services (`services.msc`) or run `mongod --dbpath C:\data\db`.
- **Docker**: `docker start taskflow-mongo` (or `docker run -d -p 27017:27017 --name taskflow-mongo mongo:7`).

### 3. Run Backend & Frontend
Open two terminals:

**Terminal 1 – Backend (`http://localhost:5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 – Frontend (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

---

## Testing Instructions

### Automated Backend API Tests (Jest + Supertest)
The backend test suite uses **Jest**, **Supertest**, and an in-memory MongoDB server (`mongodb-memory-server`) so tests execute against real Mongoose schemas, validations, password hashing, JWT checks, and MongoDB aggregations:
```bash
cd server
npm test
```
To run tests against a specific local MongoDB URI instead of the in-memory instance, set `TEST_MONGO_URI`:
```bash
TEST_MONGO_URI=mongodb://127.0.0.1:27017/taskflow_test npm test
```

### Frontend Production Build Verification
```bash
cd client
npm run build
```

---

## Screenshots

### Dashboard
![TaskFlow Dashboard](docs/screenshots/dashboard.png)

### Projects
![TaskFlow Projects](docs/screenshots/projects.png)

### Project Details
![TaskFlow Project Details](docs/screenshots/project-details.png)

### Tasks
![TaskFlow Tasks](docs/screenshots/tasks.png)

---

## Known Limitations

- Single-user ownership model: each project and task belongs to its creator; multi-user team collaboration/sharing is not included in this scope.
- Task notifications are in-app UI toasts only; email reminders for upcoming deadlines are not implemented.
- Pagination is not implemented for project/task lists (suitable for individual/small workspace datasets).

---

## AI Development Experience

The **Code0 VS Code extension** was used strictly to explore, review, and understand the existing TaskFlow codebase. All Code0 interactions were analysis and documentation sessions only—Code0 did not generate code, modify source files, run tests, or fix bugs.

### 1. Authentication Flow Analysis
- **How Code0 helped:** Mapped the end-to-end authentication sequence across the backend controllers, middleware, token helper, and frontend session context so each security boundary could be reviewed systematically.
- **What I independently verified:** Inspected `registerUser`, `loginUser`, and `getMe` in `server/controllers/authController.js`, the `bcryptjs` pre-save hook and `matchPassword` method in `server/models/User.js`, `generateToken` in `server/utils/generateToken.js`, the `protect` middleware in `server/middleware/authMiddleware.js`, and the Axios Bearer-token interceptor and `AuthProvider` in `client/src/api/axios.js` and `client/src/context/AuthContext.jsx`.
- **Outcome:** Confirmed that password hashes (`select: false` plus `formatUserResponse`) are excluded from API payloads, JWT Bearer headers protect private endpoints, and `/login` and `/register` routes are guarded via `PublicRoute` and `ProtectedRoute`.

### 2. Full-Stack Architecture Review
- **How Code0 helped:** Summarized how the React + Vite frontend communicates with the decoupled Express + Mongoose MVC layers, helping organize the system overview and folder documentation.
- **What I independently verified:** Inspected `server/app.js` (CORS setup, `/api/auth`, `/api/projects`, `/api/tasks`, and `/api/dashboard` route mounting), `server/server.js`, `server/config/db.js` (`connectDB`), `server/controllers/dashboardController.js` (`getDashboardStats`), and `client/src/App.jsx` along with the modular `client/src/api/` and `client/src/pages/` files.
- **Outcome:** Verified a clean separation between Express app setup (`app.js`) and server startup (`server.js`), real MongoDB aggregations driving dashboard metrics, and accurately documented the architecture and file tree in `README.md`.

### 3. Project and Task Authorization Review
- **How Code0 helped:** Highlighted all ownership checks, date/ID validation paths, and centralized error-handling branches across project and task endpoints for audit readiness.
- **What I independently verified:** Inspected `getProjectById`, `updateProject`, and `deleteProject` in `server/controllers/projectController.js`, `verifyOwnedProject`, `getTasks`, `createTask`, `updateTask`, and `deleteTask` in `server/controllers/taskController.js`, `assertValidObjectId` and `parseValidDate` in `server/utils/helpers.js`, and `errorHandler` in `server/middleware/errorMiddleware.js`.
- **Outcome:** Confirmed that every project and task mutation verifies `user` ownership (`403 Forbidden` on cross-user access), deleting a project cleans up its associated tasks (`Task.deleteMany`), and malformed ObjectIds or validation errors are normalized into consistent JSON error responses.
