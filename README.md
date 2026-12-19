# TaskFlow — Personal To-Do App

A multi-user personal task management web application built with **React.js**, **Node.js / Express.js**, and **MongoDB**. Developed as the **Getfly Technologies Internship Development Assignment (December 2026)**.

Every user registers their own account and can access **only their own tasks**. Strict ownership isolation is enforced on the backend for every task operation — there is no admin login, no task sharing, and no assigning tasks to other users.

---

## Key Features

- **User Accounts & Authentication**
  - Register a new account, sign in, and sign out.
  - Passwords hashed with `bcryptjs` (12 salt rounds) and never returned in API responses.
  - Sessions managed via **JWT stored in HTTP-only cookies** (`SameSite` & `Secure` aware), protecting against XSS token theft.
  - Brute-force protection on auth endpoints using `express-rate-limit`.
- **Task Management (Full CRUD)**
  - Create, view, edit, and delete personal tasks (with delete confirmation modal).
  - Mark tasks as **complete** or **reopen** them with one click.
- **Task Details**
  - Title (required, up to 120 characters)
  - Description (optional, up to 1,000 characters)
  - Priority (`low`, `medium`, `high`)
  - Due date & time (required, stored as ISO date in MongoDB and displayed in the user's local timezone)
- **Task Overview, Search & Filtering**
  - Interactive summary cards for **All Tasks**, **Pending**, **Completed**, **Overdue**, and **Upcoming**.
  - Debounced search across task titles and descriptions (regex-escaped to prevent ReDoS/syntax errors).
  - Filter by status (`all`, `pending`, `completed`, `overdue`, `upcoming`) and priority (`low`, `medium`, `high`).
  - Sort by due date (soonest/latest), priority (high → low), or creation date (newest/oldest).
- **Profile Management**
  - View account summary (avatar initials, name, email, member since date).
  - Update basic profile details (name, email, bio).
  - Change password with current-password verification. Changing the password automatically invalidates older JWT sessions via `passwordChangedAt`.
- **Modern UI & Light/Dark Mode**
  - Responsive layout built with Tailwind CSS v4.
  - Persistent Light / Dark mode toggle (`localStorage` + system preference detection).
  - Toast notifications, inline validation, loading spinners, and friendly empty states.

---

## Technologies Used

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React.js (Vite) | Fast component-based UI and SPA routing (`react-router-dom`) |
| **Styling** | Tailwind CSS v4 + `lucide-react` | Responsive utility-first styling, Light/Dark mode, clean icons |
| **HTTP Client** | Axios | API calls with `withCredentials: true` for HTTP-only cookies |
| **Backend** | Node.js + Express.js | RESTful API server, middleware pipeline, validation & error handling |
| **Database** | MongoDB + Mongoose | Document storage for users & tasks with schemas and compound indexes |
| **Security & Auth** | `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator` | Auth cookies, password hashing, headers, CORS, rate limiting, and input validation |

---

## Project Structure

```text
Getfly/
├── package.json              # Root convenience scripts
├── .gitignore
├── README.md
├── server/                   # Node.js + Express + MongoDB backend
│   ├── .env.example          # Environment variable template (no real secrets)
│   ├── package.json
│   ├── server.js             # Entry point (DB connection + server listen)
│   ├── tests/
│   │   └── taskFilters.test.js
│   └── src/
│       ├── app.js            # Express middleware & route mounting
│       ├── config/
│       │   └── db.js         # Mongoose connection helper
│       ├── models/
│       │   ├── User.js       # User schema (no role/admin fields)
│       │   └── Task.js       # Task schema (immutable `user` owner ref)
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   ├── validate.js
│       │   └── errorHandler.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── profileController.js
│       │   └── taskController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── profileRoutes.js
│       │   └── taskRoutes.js
│       └── utils/
│           ├── errors.js
│           ├── jwt.js
│           └── taskFilters.js
└── client/                   # React.js + Vite + Tailwind CSS frontend
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Dev proxy /api -> http://localhost:5000
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx           # Routing & providers
        ├── api/client.js     # Axios instance with credentials
        ├── context/          # AuthContext, ThemeContext, ToastContext
        ├── utils/dateUtils.js
        ├── components/       # Navbar, StatsCards, TaskFilters, TaskCard, TaskModal, etc.
        └── pages/            # LoginPage, RegisterPage, DashboardPage, ProfilePage, NotFoundPage
```

---

## How User Accounts & Private Tasks Are Handled

This app enforces privacy in depth at the **database schema**, **middleware**, and **controller** layers — hiding another user's tasks in the UI is never relied upon:

1. **No Admin Role or Sharing Fields**
   - `User` has no `role` or `isAdmin` field.
   - `Task` has no `sharedWith` or `assignedTo` field.
2. **Immutable Task Ownership**
   - Every task requires a `user` `ObjectId` referencing its creator and is marked `immutable: true` in Mongoose.
   - On `POST /api/tasks`, the backend always assigns `user: req.user._id` from the verified JWT — any `user` field sent in the request body is ignored.
3. **Every Task Query Is Scoped to `req.user._id`**
   - List & stats queries (`GET /api/tasks`): always filter by `{ user: req.user._id }`.
   - Single-task operations (`GET /api/tasks/:id`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/toggle`, `DELETE /api/tasks/:id`): always query by `{ _id: id, user: req.user._id }`.
   - If another user attempts to access a task ID they do not own, the API returns `404 Not Found` (preventing ID enumeration / leaking whether that task exists).
4. **Explicit Field Allowlists**
   - `PUT /api/tasks/:id` only accepts `title`, `description`, `priority`, `dueDate`, and `completed`.
   - `PUT /api/profile` only accepts `name`, `email`, and `bio`.
5. **Session & Password Security**
   - JWTs are stored in **HTTP-only** cookies (`HttpOnly`, `SameSite`, and `Secure` in production).
   - `password` has `select: false` in Mongoose so hashed passwords are never accidentally leaked.
   - Changing the password updates `passwordChangedAt`, immediately invalidating previously issued tokens, and issues a fresh cookie for the current session.

---

## API Reference

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create a new user account and set auth cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user and set auth cookie |
| `POST` | `/api/auth/logout` | Public | Clear auth cookie |
| `GET` | `/api/auth/me` | Private | Get currently signed-in user |

### Profile (`/api/profile`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | Private | Fetch authenticated user's profile |
| `PUT` | `/api/profile` | Private | Update `name`, `email`, or `bio` |
| `PUT` | `/api/profile/password` | Private | Change password (verifies current password) |

### Tasks (`/api/tasks`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Private | List user's tasks & stats (`?status=&priority=&search=&sort=`) |
| `GET` | `/api/tasks/:id` | Private | Get one task owned by the current user |
| `POST` | `/api/tasks` | Private | Create a task owned by the current user |
| `PUT` | `/api/tasks/:id` | Private | Update a task owned by the current user |
| `PATCH` | `/api/tasks/:id/toggle` | Private | Mark task complete or reopen it |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task owned by the current user |

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server status check |

---

## Environment Variables

Copy the example files and fill in your own values. **Never commit `.env` files or real credentials to GitHub.**

### `server/.env` (from `server/.env.example`)
| Variable | Example | Description |
| --- | --- | --- |
| `PORT` | `5000` | Port for the Express API server |
| `NODE_ENV` | `development` | `development` or `production` |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/taskflow` | Local MongoDB or MongoDB Atlas connection URI |
| `JWT_SECRET` | *(generate a random 64-byte hex string)* | Secret used to sign JWT auth cookies |
| `JWT_EXPIRES_IN` | `7d` | Token & cookie expiration duration |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin(s) for CORS (comma-separated if multiple) |

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### `client/.env` (optional, from `client/.env.example`)
| Variable | Example | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | *(leave empty locally)* | Only set when frontend and backend are hosted on separate domains in production (e.g., `https://api.example.com/api`) |

---

## Installation & Running Locally

### Prerequisites
- **Node.js** v18+ (includes `npm`)
- **MongoDB** (either a local MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd Getfly
```

### 2. Install dependencies
```bash
npm run install:all
```
Or install separately:
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Configure environment variables
- Copy `server/.env.example` to `server/.env` and update `MONGODB_URI` and `JWT_SECRET`.
- (Optional) Copy `client/.env.example` to `client/.env`. In local development, Vite proxies `/api` to `http://localhost:5000` automatically so HTTP-only cookies work seamlessly as same-origin.

### 4. Start the backend server
```bash
npm run dev:server
```
Backend runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 5. Start the frontend app (in a second terminal)
```bash
npm run dev:client
```
Frontend runs at `http://localhost:5173`.

### 6. Run backend tests & frontend production build
```bash
npm --prefix server test
npm run build
```

---

## Screenshots

> Add screenshots of your running application to a `docs/screenshots/` folder and update the links below before submitting to GitHub.

| Login & Registration | Task Dashboard (Light & Dark Mode) | Profile Settings |
| --- | --- | --- |
| *(Add screenshot here)* | *(Add screenshot here)* | *(Add screenshot here)* |

---

## Quick Manual Privacy Test Checklist

1. Register **User A** (`usera@example.com`) and create 2 tasks. Copy one task's `_id`.
2. Logout and register **User B** (`userb@example.com`).
3. Confirm User B sees **0 tasks** on the dashboard.
4. Try calling `GET /api/tasks/<userA_task_id>`, `PUT /api/tasks/<userA_task_id>`, `PATCH /api/tasks/<userA_task_id>/toggle`, or `DELETE /api/tasks/<userA_task_id>` while authenticated as User B — every request must return `404 Not Found`.
5. Change User B's password on the Profile page and verify the old password no longer works on login.
