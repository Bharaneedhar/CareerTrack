# CareerTrack – Job Application Tracker

CareerTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application designed to help job seekers organize, track, and analyze their job applications in a clean, SaaS-style workspace.

---

## Main Features

- **Authentication & Security**: User registration, login, JWT-based authentication, `bcryptjs` password hashing, protected routes, and user-scoped data access.
- **Dashboard & Analytics**: Real-time summary cards (Total, Applied, Interviews, Selected, Rejected), interactive status breakdown bar chart (Recharts), work-mode distribution, recent applications table, and quick-add modal.
- **Job Application Management**: Full CRUD for job applications with company name, job title, location, job type (`Remote`, `Hybrid`, `On-site`), application date, status (`Applied`, `Interview`, `Selected`, `Rejected`), job description, posting URL, recruiter name/email, and notes.
- **Search, Filter & Sort**: Live search by company name or job title, filter by application status, sort by application date (newest/oldest), and inline status updates.
- **User Profile**: View profile, update name/email, and change password with current-password verification.
- **Modern UI/UX**: Responsive sidebar navigation, modal forms, detail view modal, delete confirmation modal, toast notifications, loading states, and empty states.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv` |
| **Database** | MongoDB, Mongoose ODM |
| **Testing** | Jest, Supertest, `mongodb-memory-server` |

---

## Application Architecture & Folder Structure

```text
CareerTrack/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js       # Register, login, getMe
│   │   ├── jobController.js        # Job CRUD + aggregation stats
│   │   └── userController.js       # Profile view/update & password change
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT bearer verification
│   │   ├── errorMiddleware.js      # Centralized error & 404 handler
│   │   └── validateMiddleware.js   # express-validator result collector
│   ├── models/
│   │   ├── Job.js                  # Job application schema & indexes
│   │   └── User.js                 # User schema & password hashing hook
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   ├── api.test.js             # Jest + Supertest integration tests
│   │   └── setup.js                # In-memory MongoDB test lifecycle
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── jobValidator.js
│   │   └── userValidator.js
│   ├── .env.example
│   ├── app.js                      # Express app configuration
│   ├── package.json
│   └── server.js                   # Entry point
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js           # Axios instance + JWT interceptors
│   │   ├── components/
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── JobDetailModal.jsx
│   │   │   ├── JobModal.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SidebarLayout.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── JobsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Schema

### `User`
- `name` (String, required, 2–80 chars)
- `email` (String, required, unique, lowercase, indexed)
- `password` (String, required, min 6 chars, `select: false`, hashed with bcryptjs)
- `createdAt`, `updatedAt` (Timestamps)

### `Job`
- `userId` (ObjectId, ref `User`, required, indexed)
- `companyName` (String, required, indexed)
- `jobTitle` (String, required, indexed)
- `location` (String)
- `jobType` (Enum: `Remote`, `Hybrid`, `On-site`)
- `applicationDate` (Date, default `Date.now`, indexed)
- `status` (Enum: `Applied`, `Interview`, `Selected`, `Rejected`, default `Applied`, indexed)
- `description` (String)
- `jobUrl` (String)
- `recruiterName` (String)
- `recruiterEmail` (String)
- `notes` (String)
- `createdAt`, `updatedAt` (Timestamps)
- Compound indexes: `{ userId: 1, applicationDate: -1 }` and `{ userId: 1, status: 1 }`

---

## API Endpoint Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Get current authenticated user |

### Job Applications (`/api/jobs`) — Protected
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/jobs` | Private | Create a new job application |
| `GET` | `/api/jobs` | Private | List user's jobs (`?search=`, `?status=`, `?sort=newest\|oldest`) |
| `GET` | `/api/jobs/stats` | Private | Get aggregated status counts, work mode counts, and 5 recent jobs |
| `GET` | `/api/jobs/:id` | Private | Get a single job application (owner-only) |
| `PUT` | `/api/jobs/:id` | Private | Update a job application (owner-only) |
| `DELETE` | `/api/jobs/:id` | Private | Delete a job application (owner-only) |

### User Profile (`/api/users`) — Protected
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Private | Get user profile |
| `PUT` | `/api/users/profile` | Private | Update user name and email |
| `PUT` | `/api/users/change-password` | Private | Verify current password and update to new password |

---

## Installation & Configuration

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local MongoDB instance or MongoDB Atlas connection string)

### 2. Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/careertrack
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Run the Application
```bash
# Terminal 1 — Start Backend API
cd backend
npm run dev

# Terminal 2 — Start Frontend Dev Server
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Testing Instructions

Backend integration tests use **Jest**, **Supertest**, and **mongodb-memory-server** so they run cleanly without requiring an external MongoDB instance:

```bash
cd backend
npm test
```

Test coverage includes:
1. User registration & password exclusion from API responses
2. Duplicate email registration (`409 Conflict`)
3. User login & invalid credentials handling (`401 Unauthorized`)
4. Unauthorized access blocking on private routes
5. Job CRUD operations, invalid MongoDB ObjectId handling (`400`), and cross-user ownership enforcement (`403`)
6. Search, status filtering, date sorting, and dashboard aggregation stats
7. User profile view, profile update, and password change

---

## Screenshots

> Add screenshots of your running application here (e.g., Login, Dashboard, Job Applications Table, Add/Edit Modal, Profile Settings).

---

## Known Limitations

- **Single-user workspace**: Applications are private to each authenticated user; there is no team sharing or recruiter portal.
- **No file uploads**: Resume/cover letter PDF attachments are not stored; links can be saved in notes or job URL fields.
- **No email reminders**: Interview follow-up reminders are not sent via email.

---

## Code0 AI Development Experience

> **Instructions**: Document 3–5 real development activities where you used the **Code0 VS Code extension** during development. Fill in each section based on your actual usage.

### Activity 1: Fix Backend Environment Configuration
- **Development task**: Resolve the backend startup error caused by the missing `MONGO_URI` environment variable.
- **How Code0 assisted**: Traced configuration loading from `server.js` to the database connection helper and identified that dotenv reads `backend/.env`, not `.env.example`. Created a local environment-file template.
- **What I independently reviewed or verified**: Ran `npm start` again and checked that the missing-variable error was gone; startup then proceeded to the database connection stage.
- **Final implementation outcome**: The backend loads `MONGO_URI` from its local environment file. A subsequent Atlas TLS error remains under investigation.

### Activity 2: Configure MongoDB Atlas
- **Development task**: Use the existing MongoDB Atlas cluster instead of requiring a local MongoDB installation.
- **How Code0 assisted**: Adapted the connection string to the provided Atlas SRV hostname and `careertrack` database, and separated the tracked example configuration from the local database password.
- **What I independently reviewed or verified**: Checked that the URI uses the Atlas cluster hostname and database name, and that `.env` files are ignored by Git.
- **Final implementation outcome**: The backend is configured to target Atlas; the database connection still depends on valid Atlas credentials and network access.

### Activity 3: Investigate Atlas TLS Connection Failure
- **Development task**: Diagnose the OpenSSL TLS alert returned while connecting to Atlas.
- **How Code0 assisted**: Checked the URI structure and SRV DNS lookup, then probed TLS negotiation with the discovered cluster nodes without exposing credentials.
- **What I independently reviewed or verified**: Reran `npm start` and compared its output with the earlier missing-variable error. I did not disable TLS verification.
- **Final implementation outcome**: The URI resolves to Atlas nodes, but TLS negotiation is inconsistent from the current network. Atlas network access and local firewall or VPN settings still need to be checked.
