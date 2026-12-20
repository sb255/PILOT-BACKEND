
# PILOT BACKEND — IMPLEMENTATION PROGRESS REPORT

> **Project:** PILOT  
> **Document:** Implementation Progress and Technical Development Report  
> **Current Milestone:** Step 2 — PostgreSQL User Model Planning  
> **Last Updated:** December 21, 2026

---

# Table of Contents

1. Purpose of This Document
2. Project Information
3. Project Objective
4. Development Environment
5. Authentication Architecture Decision
6. Agreed Backend Project Structure
7. Backend Folder Responsibilities
8. Database Design
9. Session Configuration Design
10. Environment Configuration
11. Express Middleware Order
12. Authentication API Design
13. Frontend Authentication Architecture
14. AuthContext.tsx — Frontend Authentication State
15. ProtectedRoute.tsx — Authorised Webpages
16. React Router Configuration
17. How Authentication Works After Login
18. What Happens When a User Refreshes?
19. Backend Authentication Middleware
20. Authentication vs Authorization
21. Important Security Decisions
22. Current Development Progress
23. Next Development Roadmap
24. Instructions for Future AI Conversations
25. Repository References

---

# 1. Purpose of This Document

This document records the technical architecture, project structure, implementation decisions, and development progress of PILOT.

It serves as persistent technical documentation for future AI conversations and developers.

Whenever this document is provided in a new conversation, AI should read it before suggesting code changes.

The objective is to ensure that future development continues from the previous milestone without repeatedly explaining the project.

> **Important:** This report distinguishes between agreed architectural decisions, proposed implementations, and functionality that has actually been verified. Proposed files must not be considered implemented until checked against the GitHub repository.

---

# 2. Project Information

## Project Name

PILOT

## Repository Links

**Frontend Repository:**

https://github.com/sb255/PILOT-FRONTEND

**Backend Repository:**

https://github.com/sb255/PILOT-BACKEND

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router

### Backend

- Node.js
- Express.js
- JavaScript ES Modules
- PostgreSQL
- node-postgres (`pg`)

### Authentication

- `express-session`
- `connect-pg-simple`
- `bcryptjs`

### Additional Dependencies

- Zod
- Helmet
- CORS
- express-rate-limit
- dotenv

---

# 3. Project Objective

PILOT is being developed as a full-stack application with a separate React frontend and Express backend.

The current development objective is to implement a secure authentication system using PostgreSQL-backed sessions.

## Selected Architecture

- React handles registration, login and the user interface.
- Express handles authentication and API requests.
- PostgreSQL stores registered user information.
- `express-session` manages authenticated sessions.
- `connect-pg-simple` stores sessions in PostgreSQL.
- HTTP-only cookies transport session identifiers between the browser and backend.
- `bcryptjs` hashes passwords before they are stored.
- React Context maintains the current user's authentication state.
- React Router protects authorised webpages.
- Express middleware protects private backend APIs.

The developer has selected PostgreSQL-backed sessions instead of manually managing authentication tokens in `localStorage`.

---

# 4. Development Environment

## 4.1 PostgreSQL Docker Container

PostgreSQL 16 runs locally in Docker.

**Container name:** `my-postgres`

### Initial Docker Command

```bash
docker run --name my-postgres \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secret123 \
  -e POSTGRES_DB=myapp \
  -p 5432:5432 \
  -d postgres:16
```

### Database Configuration

| Setting | Value |
|---|---|
| Container | `my-postgres` |
| Database | `myapp` |
| Username | `admin` |
| Port | `5432` |
| PostgreSQL version | `16` |
| Host | `localhost` |

The credentials above are development examples only.

## 4.2 pgAdmin

pgAdmin 4 runs in another Docker container.

**Container name:** `my-pgadmin`

**Browser URL:** http://localhost:5050

### PostgreSQL Connection from pgAdmin

| Setting | Value |
|---|---|
| Host | `my-postgres` |
| Port | `5432` |
| Database | `myapp` |
| Username | `admin` |

A shared Docker network was created:

`my-network`

Both containers were connected to this network.

## 4.3 Backend Database Connection

The Express application runs outside Docker.

Therefore, its PostgreSQL connection uses:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=secret123
DB_NAME=myapp
```

> **Important:** The backend repository's `.env.example` was previously reported to contain `brand_db` and `brand_user`. This discrepancy must be checked and resolved before authentication development.



# 5. Authentication Architecture Decision

We selected:

`express-session + connect-pg-simple + PostgreSQL`

## 5.1 Why PostgreSQL-backed Sessions?

HTTP is stateless. The backend needs a way to recognize authenticated users across multiple requests.

Express sessions solve this problem.

When a user logs in:

1. Express verifies the user's credentials.
2. Express creates a session.
3. A session identifier is generated.
4. Session information is saved in PostgreSQL.
5. The browser receives an HTTP-only cookie containing the session identifier.
6. Subsequent requests automatically include the cookie.
7. Express retrieves the session from PostgreSQL.

## 5.2 Responsibilities of the Packages

### express-session

Manages sessions in the Express application.

Provides:

- Session creation.
- Session identification.
- Session access through `req.session`.
- Session destruction during logout.

### connect-pg-simple

Provides PostgreSQL session storage.

It allows Express sessions to persist in PostgreSQL rather than remaining only in backend memory.

It will manage a table named:

`session`

### bcryptjs

Hashes passwords before inserting them into the users table.

Passwords must never be stored as plain text.

### pg

Provides the PostgreSQL connection pool used by application database queries and the session store.

---

# 6. Agreed Backend Project Structure

The proposed backend structure:

```text
PILOT-BACKEND/
│
├── src/
│   │
│   ├── config/
│   │   ├── db.js
│   │   └── session.js
│   │
│   ├── controllers/
│   │   └── authController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── validateMiddleware.js
│   │
│   ├── models/
│   │   └── userModel.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── index.js
│   │
│   ├── validations/
│   │   └── authValidation.js
│   │
│   ├── utils/
│   │   └── asyncHandler.js
│   │
│   └── app.js
│
├── migrations/
│   └── 001_create_users.sql
│
├── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── PROJECT_CONTEXT.md
└── IMPLEMENTATION_PROGRESS.md
```

This is the agreed target structure. Actual file creation and migration must be verified.

---

# 7. Backend Folder Responsibilities

## 7.1 src/config/

Contains application configuration.

### db.js

Responsible for:

- Creating a PostgreSQL connection pool.
- Reading database credentials from environment variables.
- Exporting the shared pool.
- Handling unexpected PostgreSQL errors.

### session.js

Responsible for:

- Configuring `express-session`.
- Configuring `connect-pg-simple`.
- Connecting the session store to PostgreSQL.
- Defining session cookie settings.
- Configuring session expiration.
- Exporting session middleware.

## 7.2 src/controllers/

Contains application business logic.

### authController.js

Will implement:

- User registration.
- Password hashing.
- User login.
- Password verification.
- Session creation.
- Current-user information.
- Logout.

## 7.3 src/middleware/

Contains reusable Express middleware.

### authMiddleware.js

Checks whether a user has a valid authenticated session.

Protects private API endpoints.

### validateMiddleware.js

Handles request validation using Zod schemas.

## 7.4 src/models/

Contains database operations.

### userModel.js

Will implement:

- `createUser()`
- `findUserByEmail()`
- `findUserById()`

SQL queries belong here.

## 7.5 src/routes/

Contains API endpoint definitions.

### authRoutes.js

Defines authentication endpoints.

### index.js

Can centralize application route registration.

## 7.6 src/validations/

Contains request validation schemas.

### authValidation.js

Defines registration and login validation rules.

## 7.7 src/utils/

Contains reusable helper functions.

### asyncHandler.js

Provides asynchronous Express route error handling if required.

## 7.8 migrations/

Contains SQL scripts for database schema changes.

### 001_create_users.sql

Will create the initial users table.

## 7.9 src/app.js

Responsible for:

- Creating Express application.
- Registering Helmet.
- Configuring CORS.
- Configuring JSON parsing.
- Registering session middleware.
- Registering application routes.
- Configuring health-check endpoints.

## 7.10 server.js

Responsible for starting the HTTP server.

Application configuration and server startup should remain separate.

---

# 8. Database Design

The initial authentication architecture requires two tables.

## 8.1 users Table

**Purpose:** Stores registered user account information.

### Proposed Schema

| Column | Type | Purpose |
|---|---|---|
| id | UUID | Unique user ID |
| name | VARCHAR(100) | User's name |
| email | VARCHAR(255) | Unique email |
| password_hash | TEXT | Hashed password |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update timestamp |

### Proposed SQL

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

> **Important:** This is the proposed authentication schema, not necessarily the same as the previously created manual test table.

Existing frontend registration fields must be inspected before finalizing the schema.

## 8.2 session Table

**Purpose:** Stores authenticated user sessions.

The table will be managed by `connect-pg-simple`.

### Typical Columns

| Column | Purpose |
|---|---|
| sid | Session identifier |
| sess | Session data stored as JSON |
| expire | Session expiration |

### Proposed Configuration

```javascript
new PgSession({
    pool,
    tableName: "session",
    createTableIfMissing: true,
});
```

The session table should not be manually recreated if `connect-pg-simple` manages it.

---

# 9. Session Configuration Design

**Proposed file:** `src/config/session.js`

### Proposed Configuration

```javascript
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pool from "./db.js";

const PgSession = connectPgSimple(session);

const sessionMiddleware = session({
    name: "pilot.sid",

    store: new PgSession({
        pool,
        tableName: "session",
        createTableIfMissing: true,
    }),

    secret: process.env.SESSION_SECRET,

    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
    },
});

export default sessionMiddleware;
```

## Key Decisions

| Setting | Decision |
|---|---|
| Cookie name | `pilot.sid` |
| Session storage | PostgreSQL |
| Session table | `session` |
| Cookie HTTP-only | Enabled |
| Session lifetime | 24 hours |
| Secure cookies | Enabled in production |
| Unmodified sessions | Not unnecessarily saved |

Production deployment must configure HTTPS, trusted proxies where necessary, correct cookie policy and CSRF protection.

The session secret must be a strong random secret stored in `.env`.

---

# 10. Environment Configuration

**Proposed `.env`:**

```env
PORT=3000

NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASSWORD=secret123
DB_NAME=myapp

SESSION_SECRET=replace_with_a_long_random_secret

FRONTEND_URL=http://localhost:5173
```

Actual database values must match the running PostgreSQL container.

The `.env` file must never be committed to GitHub.

The `.env.example` file should contain placeholders instead of real credentials.
```


# 11. Express Middleware Order

The proposed Express configuration:

1. Helmet.
2. CORS.
3. `express.json()`.
4. `express-session`.
5. Application routes.

### Example

```javascript
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
}));

app.use(express.json());

app.use(sessionMiddleware);

app.use("/api/auth", authRoutes);
```

The session middleware must execute before authentication routes because controllers and middleware depend on `req.session`.

The frontend must send requests using:

```typescript
credentials: "include"
```

For production deployment behind a reverse proxy, configure trust-proxy settings and secure cookie behavior correctly.

---

# 12. Authentication API Design

The following endpoints have been selected.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve current user |
| POST | `/api/auth/logout` | Destroy current session |

## 12.1 Registration

Expected operations:

1. Validate request data.
2. Check whether email already exists.
3. Hash password using bcrypt.
4. Insert user into PostgreSQL.
5. Return registration success.

## 12.2 Login

Expected operations:

1. Find user using email.
2. Verify password using bcrypt.
3. Regenerate session ID.
4. Save user ID in session.
5. Persist session in PostgreSQL.
6. Return user information and success response.

## 12.3 Current User

Expected operations:

1. Receive browser session cookie.
2. Retrieve session.
3. Verify authentication.
4. Retrieve current user.
5. Return public user information.

## 12.4 Logout

Expected operations:

1. Destroy server-side session.
2. Clear browser cookie.
3. Return logout success.

---

# 13. Frontend Authentication Architecture

**Frontend repository:**

https://github.com/sb255/PILOT-FRONTEND

The developer has already reported having:

- Registration page.
- Registration functionality.
- Session-token handling.

The exact existing implementation must be inspected.

We have agreed on the following proposed frontend structure:

```text
PILOT-FRONTEND/
│
└── src/
    │
    ├── components/
    │   └── ProtectedRoute.tsx
    │
    ├── context/
    │   └── AuthContext.tsx
    │
    ├── services/
    │   └── authService.ts
    │
    ├── pages/
    │   ├── Login.tsx
    │   ├── Register.tsx
    │   ├── Dashboard.tsx
    │   ├── Profile.tsx
    │   └── Settings.tsx
    │
    ├── App.tsx
    └── main.tsx
```

The frontend additions are architectural proposals, not confirmed existing files.

---

# 14. AuthContext.tsx — Frontend Authentication State

**Purpose:** Maintain the current user's authentication state throughout the React application.

## 14.1 Proposed State

| Property | Purpose |
|---|---|
| user | Current user's public information |
| isAuthenticated | Indicates whether a user is logged in |
| loading | Indicates whether initial authentication checking is running |
| refreshUser | Requests current user information from backend |

## 14.2 Proposed User Object

```typescript
interface User {
    id: string;
    name: string;
    email: string;
}
```

The context should be implemented using React Context API.

### Important

React Context stores the current user's information in application memory.

It does not store the session identifier.

The browser stores the HTTP-only session cookie automatically.

## 14.3 Initial Authentication Check

When the application loads:

1. AuthContext begins in a loading state.
2. Frontend calls `GET /api/auth/me`.
3. Browser automatically sends its eligible session cookie.
4. Express checks the session in PostgreSQL.
5. If valid, backend returns the user.
6. AuthContext updates the user state.
7. Loading becomes false.

If the session is invalid or expired, the user remains unauthenticated.

This mechanism also supports authentication restoration after browser refresh.

---

# 15. ProtectedRoute.tsx — Authorised Webpages

**Purpose:** Restrict access to private frontend pages.

A ProtectedRoute component checks authentication before rendering the requested page.

## 15.1 Proposed Implementation

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return <div>Checking authentication...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
```

## 15.2 Expected Behavior

| User state | Result |
|---|---|
| Authentication loading | Display loading screen |
| Authenticated | Display requested protected page |
| Unauthenticated | Redirect to login |

ProtectedRoute controls the frontend interface.

It is not a replacement for backend authentication middleware.

---

# 16. React Router Configuration

The frontend will use React Router to distinguish public and protected webpages.

## 16.1 Public Pages

Examples:

- `/login`
- `/register`

These pages can be accessed without authentication.

## 16.2 Protected Pages

Examples:

- `/dashboard`
- `/profile`
- `/settings`

These pages require authentication.

## 16.3 Proposed Route Configuration

```tsx
import {
    BrowserRouter,
    Routes,
    Route,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        <Route
                            path="/settings"
                            element={<Settings />}
                        />

                    </Route>

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
```

New private pages can be added inside the protected route.

The actual existing React Router configuration must be inspected before modifying `App.tsx`.
```


# 17. How Authentication Works After Login

Example: A user named John logs into PILOT.

1. John submits his email and password.
2. React sends the credentials to Express.
3. Express verifies the password against the stored password hash.
4. Express regenerates the session ID.
5. Express stores John's user ID in the session.
6. `connect-pg-simple` persists the session in PostgreSQL.
7. The browser receives the HTTP-only session cookie.
8. React updates AuthContext with John's public information.
9. Protected webpages become accessible.

The browser does not need to manually store the session ID.

---

# 18. What Happens When a User Refreshes?

This is an important requirement.

Suppose John is logged in and visits:

`http://localhost:5173/dashboard`

When he refreshes the page:

1. React application reloads.
2. React Context starts with no user loaded.
3. AuthContext temporarily enters loading state.
4. Frontend calls `GET /api/auth/me`.
5. Browser automatically includes the session cookie.
6. Express retrieves the session from PostgreSQL.
7. Express identifies John.
8. Backend returns John's public information.
9. React updates AuthContext.
10. ProtectedRoute permits access to the dashboard.

Therefore, the user does not have to log in again after every browser refresh, provided the session remains valid.

---

# 19. Backend Authentication Middleware

> **IMPORTANT:** Frontend route protection is not sufficient for application security.

A user can bypass the React interface and directly call backend endpoints.

Therefore, private backend APIs must independently verify authentication.

**Proposed middleware:**

`src/middleware/authMiddleware.js`

## Implementation

```javascript
export const requireAuth = (req, res, next) => {
    if (!req.session?.userId) {
        return res.status(401).json({
            message: "Authentication required",
        });
    }

    next();
};
```

## Example

```javascript
app.get(
    "/api/profile",
    requireAuth,
    profileController
);
```

The middleware checks whether the current session contains an authenticated user ID.

The backend must also check resource ownership and permissions where required.

---

# 20. Authentication vs Authorization

These are two different concepts.

## Authentication

Answers:

**Who are you?**

Example:

John successfully logs into PILOT.

The application verifies his identity.

## Authorization

Answers:

**What are you allowed to access or do?**

Example:

John is authenticated and can access his profile.

However, he may not be allowed to access an administrator-only page.

For future development, PILOT may introduce Role-Based Access Control (RBAC).

### Possible Roles

- Admin
- Moderator
- Regular user

RBAC is a future extension, not part of the initial authentication milestone.

---

# 21. Important Security Decisions

The following security requirements have been established:

- Passwords must be hashed using bcrypt.
- Session identifiers must not be manually stored in `localStorage`.
- Session cookies must be HTTP-only.
- Secure cookies must be enabled in production.
- CORS must allow the exact frontend origin.
- CORS credentials must be enabled.
- Backend APIs must validate authentication independently.
- Session IDs must be regenerated after login.
- Sessions must be destroyed during logout.
- Session secrets must be private and randomly generated.
- Production deployment must use HTTPS.
- CSRF protection must be considered for cookie-based authentication.
- Database queries must use parameterized SQL.
- User responses must never expose password hashes or session secrets.

---

# 22. Current Development Progress

The current milestone is the architecture and planning phase through Step 2.

| Feature | Status |
|---|---|
| Frontend repository | Exists |
| Backend repository | Exists |
| React + TypeScript + Vite | Reported implemented |
| Express backend | Exists |
| PostgreSQL Docker container | Set up |
| pgAdmin Docker container | Set up |
| PostgreSQL connection | Previously implemented/tested |
| Database health-check endpoint | Previously reported |
| Manual test users table | Created previously |
| Registration page | Exists in frontend |
| Backend project structure | Designed and agreed |
| PostgreSQL users schema | Proposed |
| PostgreSQL session schema | Designed |
| express-session configuration | Proposed |
| connect-pg-simple integration | Not verified |
| User model | Not implemented/verified |
| Registration API | Needs verification |
| Login API | Needs verification |
| Backend authentication middleware | Not implemented/verified |
| AuthContext | Designed, not implemented/verified |
| ProtectedRoute | Designed, not implemented/verified |
| React Router protected pages | Designed, not implemented/verified |
| Current-user endpoint | Not implemented/verified |
| Logout endpoint | Not implemented/verified |
| Full authentication testing | Pending |

---

# 23. Next Development Roadmap

Development should continue in the following order.

## Phase 1: Backend Foundation

- Inspect existing backend source code.
- Organize the backend project structure.
- Verify PostgreSQL connection.
- Implement `userModel.js`.
- Create the users migration.
- Verify the users table in pgAdmin.

## Phase 2: Session Management

- Install or verify `express-session`.
- Install or verify `connect-pg-simple`.
- Create `session.js`.
- Configure session middleware.
- Enable automatic session-table creation.
- Verify session records in PostgreSQL.
- Test session persistence after restarting Express.

## Phase 3: Authentication APIs

- Implement registration validation.
- Implement registration controller.
- Implement password hashing.
- Implement login controller.
- Regenerate session ID after login.
- Implement authentication middleware.
- Implement `GET /api/auth/me`.
- Implement `POST /api/auth/logout`.

## Phase 4: Frontend Authentication

- Inspect existing registration and login pages.
- Create or update `authService.ts`.
- Implement `AuthContext.tsx`.
- Implement `ProtectedRoute.tsx`.
- Integrate React Router.
- Connect existing registration page.
- Connect existing login page.
- Add authentication state to the application.

## Phase 5: Testing

Test the following scenarios:

- Successful registration.
- Duplicate email registration.
- Password hashing.
- Successful login.
- Invalid login credentials.
- Session creation.
- Session record in PostgreSQL.
- Accessing protected pages.
- Accessing protected APIs.
- Refreshing an authenticated webpage.
- Session expiration.
- Logout.
- Accessing protected pages after logout.

## Phase 6: Future Authorization

Once basic authentication works:

- Introduce user roles.
- Implement role-based middleware.
- Introduce admin-only pages.
- Implement permission checks.
- Protect user-owned resources.



# 24. Instructions for Future AI Conversations

Whenever this document is provided in a new conversation:

1. Read the entire report.
2. Understand the selected PostgreSQL-backed session architecture.
3. Understand the difference between users and sessions.
4. Understand the purpose of AuthContext and ProtectedRoute.
5. Understand that frontend protection and backend authorization are separate.
6. Inspect the latest GitHub source code before suggesting modifications.
7. Do not assume proposed files have already been implemented.
8. Continue from the next pending development task.
9. Do not unnecessarily rewrite working code.
10. Use JavaScript ES Modules for backend examples.
11. Use React and TypeScript for frontend examples.
12. Explain unfamiliar concepts step by step.
13. Preserve the existing frontend design and functionality.
14. Update this document after significant implementation milestones.

If this report conflicts with the latest repository code, the repository is the source of truth for actual implementation.

---

# 25. Repository References

## Frontend Repository

https://github.com/sb255/PILOT-FRONTEND

## Backend Repository

https://github.com/sb255/PILOT-BACKEND

## Overall Project Documentation

`PROJECT_CONTEXT.md`

## Implementation Progress

`IMPLEMENTATION_PROGRESS.md`

---

# CURRENT DEVELOPMENT POSITION

**Current milestone:** Step 2 — PostgreSQL User Model Planning.

**Selected authentication architecture:**

PostgreSQL-backed sessions using `express-session` and `connect-pg-simple`.

**Frontend protection architecture:**

React Context API + ProtectedRoute + React Router.

## Next Immediate Task

Inspect the existing backend code, implement `userModel.js`, create the users migration, and verify the database schema.

Do not jump directly into frontend protected routes until the backend authentication endpoints are working.

---

**END OF IMPLEMENTATION PROGRESS REPORT**
