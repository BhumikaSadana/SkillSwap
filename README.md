# SkillSwap: Peer-to-Peer Skill Exchange

Students exchange skills instead of paying for tutoring. Teach a session, earn 1 credit, spend it learning from someone else. Every teaching skill is verified by an admin before it goes live.

**Full stack:** React (Vite) + Node.js/Express + MongoDB Atlas (Mongoose), with Winston logging, Redis caching, Docker and GitHub Actions CI

## Features
- Register / Login with bcrypt password hashing and JWT
- Admin and User roles (role-based API access, protected routes, role-based UI)
- Add skills with proof (file upload with progress bar, or link); admin approves or rejects
- Skill matching (teach vs want-to-learn, mutual matches first)
- Availability slots with search, date filter and pagination
- Session booking (meeting link is revealed only after booking)
- Learning credits: 2 free on signup, +1 for teaching, -1 for learning (atomic update, no double credit)
- Session completion, feedback and average ratings (MongoDB aggregation)
- Teacher profile page with reviews
- Admin panel: stats, skill requests (pending / verified / rejected), all users
- Central error handler with a custom `AppError`, input sanitization, EventEmitter notifications
- Structured logging with Winston (morgan HTTP logs piped into Winston), written to `backend/logs/`
- Redis cache (cache-aside, 30 s TTL) for admin statistics, invalidated when a skill is approved or rejected; the app still works if Redis is not running
- Docker and Docker Compose setup, and a GitHub Actions CI pipeline

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Context API, hooks, Bootstrap 5 + custom CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose 8 |
| Auth and uploads | jsonwebtoken, bcryptjs, multer |
| Extras | cors, dotenv, morgan, nodemon |
| Logging and cache | Winston, Redis |
| DevOps | Docker, Docker Compose, GitHub Actions |
| Deployment | Render (backend), Vercel (frontend) |

## Folder structure
```
skillswap/
├── backend/
│   ├── server.js
│   ├── .env
│   ├── config/db.js            (MongoDB connection)
│   ├── models/                 (User, Skill, Session, Feedback)
│   ├── controllers/            (auth, skill, admin, match, session, feedback, profile)
│   ├── routes/
│   ├── middleware/             (auth, role, upload, sanitize, error)
│   ├── utils/                  (AppError.js, events.js, logger.js, cache.js)
│   ├── logs/                   (Winston log files, git-ignored)
│   ├── Dockerfile, .dockerignore
│   └── uploads/                (proof files)
├── client/                     (React app)
│   ├── .env
│   ├── vite.config.js          (dev proxy to the backend)
│   └── src/
│       ├── api/axios.js        (Axios instance + interceptors)
│       ├── context/AuthContext.jsx
│       ├── hooks/useFetch.js
│       ├── components/         (Navbar, AuthShell, ProtectedRoute, Status)
│       ├── pages/              (Home, Login, Register, Dashboard, Skills, Sessions, TeacherProfile, Admin)
│       ├── App.jsx, main.jsx, styles.css
│   └── vercel.json             (SPA rewrite for deployment)
├── docker-compose.yml          (backend + Redis)
├── .github/workflows/ci.yml    (CI pipeline)
└── frontend/                   (old HTML version from the first phase, kept as backup)
```

## How to run
Prerequisites: Node.js and a free MongoDB Atlas cluster (M0).

1. **Backend**
   ```
   cd backend
   npm install        (first time only)
   npm run dev
   ```
   Expected output:
   ```
   MongoDB connected: ...mongodb.net
   Server running on port 5000
   ```
2. **Frontend** (second terminal)
   ```
   cd client
   npm install        (first time only)
   npm run dev
   ```
3. Open **http://localhost:5173** in the browser.

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`, so no CORS setup is needed during development.

### Run with Docker (backend + Redis)
Install Docker Desktop, then from the project root:
```
docker compose up --build
```
Logs should show `MongoDB connected` and `Redis connected`. MongoDB stays on Atlas; Docker packages the backend and Redis so they run the same on any machine.

## Environment variables
`backend/.env`
```
PORT=5000
JWT_SECRET=skillswap_secret_key_change_me
ADMIN_EMAIL=admin@skillswap.com
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/skillswap?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
REDIS_URL=redis://localhost:6379   (optional; Docker Compose sets it automatically)
LOG_LEVEL=info                     (optional)
```
`client/.env`
```
VITE_API_URL=/api
VITE_FILE_URL=            (set to the backend URL in production, for proof file links)
```
Registering with `ADMIN_EMAIL` creates the admin account. Never commit `.env` files.

## Database design (MongoDB + Mongoose)
| Collection | Key fields | Notes |
|---|---|---|
| users | name, email (unique), password (hashed, `select:false`), role, credits | `pre('save')` hashes the password, `comparePassword()` method, `toJSON` hides the password |
| skills | user (ref User), name, nameKey, type, proofLink, proofFile, status | compound unique index `(user, nameKey, type)`, case-insensitive match through `nameKey` |
| sessions | teacher (ref), learner (ref), skillName, date, time, meetLink, status | compound unique index `(teacher, date, time)`, virtual `dateTime`, static `findOpen()` |
| feedbacks | session (ref, unique), from (ref), to (ref), rating 1-5, comment | one rating per session |

- **Referencing** is used for users, skills, sessions and feedback (they are queried and updated independently, and `populate()` joins them).
- **Aggregation** is used for teacher average ratings, profile stats and admin stats.
- **Atomic updates:** booking and completion use `findOneAndUpdate` with a status filter plus `$inc` for credits, so a slot cannot be booked twice and credits cannot be transferred twice.

## Syllabus coverage (CE-2)
| Topic | Where it is used |
|---|---|
| Atlas, Mongoose, CRUD | `config/db.js`, all controllers |
| Schemas, models, validation | `models/` |
| find, populate, aggregation | admin skill list, matching, ratings, stats |
| Indexing, compound indexes | `Skill`, `Session`, `User.email` |
| Middleware, virtuals, statics, methods | `User.pre('save')`, `Session.dateTime`, `Session.findOpen()`, `comparePassword()` |
| Custom errors | `utils/AppError.js`, `middleware/errorMiddleware.js` (handles Validation, Cast, duplicate key, JWT, Multer errors) |
| React fundamentals | JSX, components, props, state, controlled forms, conditional rendering, lists with keys |
| Hooks | `useState`, `useEffect`, `useContext`, `useReducer` (Sessions filters), custom hook `useFetch` |
| React Router | public, protected and role-based routes, nested layout routes, params (`/teacher/:id`) |
| Axios and Context API | `api/axios.js` with token interceptor, `AuthContext` (login, register, logout, refresh) |
| Full-stack integration | CORS, env variables, dev proxy, JWT in localStorage, loading and error states, file upload with progress bar, search, filters, pagination, form validation |

## DevOps (Topic 8)
| Topic | Implementation |
|---|---|
| Logging, Winston/Morgan, structured logging | `utils/logger.js`: JSON logs to `logs/combined.log` and `logs/error.log`, readable console output; morgan HTTP logs go through Winston; errors logged with stack and path |
| Caching, Redis, cache strategies | `utils/cache.js`: cache-aside with TTL for `GET /api/admin/stats`, deleted on skill approve/reject; falls back to the database if Redis is down |
| Docker basics, Dockerfile, Compose | `backend/Dockerfile` (node:20), `docker-compose.yml` runs backend and Redis together |
| CI/CD basics, GitHub Actions | `.github/workflows/ci.yml` on every push and pull request: backend install and syntax check, client build, Docker image build |
| Deployment, cloud platforms, environment configuration | Backend on Render (root directory `backend`, start command `npm start`), frontend on Vercel (root directory `client`); all secrets come from environment variables |
| Microservices, API Gateway, service discovery | Concepts only (not implemented); SkillSwap is a modular monolith |

### Deployment steps
1. Push the project to GitHub (`.gitignore` must contain `node_modules`, `.env`, `logs`, `uploads`).
2. **Render:** New Web Service, root directory `backend`, build `npm install`, start `npm start`, add `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `CLIENT_URL`.
3. **Vercel:** import the repo, root directory `client`, set `VITE_API_URL=https://<render-url>/api` and `VITE_FILE_URL=https://<render-url>`.
4. Put the Vercel URL into `CLIENT_URL` on Render and redeploy.

Note: on the free Render plan the first request after idle time is slow, and uploaded proof files are lost on restart (cloud storage such as Cloudinary is future scope).

## Demo flow
1. Register the admin (`admin@skillswap.com`) and two students.
2. Student A adds a **teach** skill with proof; Student B adds the same skill as **learn**.
3. Admin logs in and approves A's skill (Admin panel, Pending tab).
4. A creates a slot with a meeting link; B sees the match on the dashboard and books the slot (1 credit).
5. A marks the session complete (credits move: A +1, B -1); B rates the session.
6. Open MongoDB Atlas / Compass to show the `users`, `skills`, `sessions` and `feedbacks` collections.

## API overview
| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Skills | `POST /api/skills` (multipart, field `proof`), `GET /api/skills/my` |
| Admin | `GET /api/admin/skills?status=`, `PUT /api/admin/skills/:id` (body `{status}`), `GET /api/admin/users`, `GET /api/admin/stats` |
| Match | `GET /api/match` |
| Sessions | `POST /api/sessions/availability`, `GET /api/sessions/available?skill=&date=&page=&limit=`, `POST /api/sessions/:id/book`, `GET /api/sessions/my`, `PUT /api/sessions/:id/complete` |
| Feedback | `POST /api/feedback/:sessionId`, `GET /api/feedback/teacher/:teacherId` |
| Profile | `GET /api/profile/:userId` |

All routes except register and login need `Authorization: Bearer <token>`. Admin routes also need the admin role.

## Security notes
- Passwords are hashed with bcrypt (10 rounds) in a Mongoose `pre('save')` hook and are never returned by the API.
- JWT expires in 7 days; an expired token only forces a new login, no data is deleted.
- The admin approval gate is enforced on the backend (slots and matching only use approved teach skills), not only in the UI.
- Uploads are limited to jpg, png and pdf, 2 MB.

## Future scope
Real-time chat and video, email notifications, cloud file storage (S3 / Cloudinary), refresh tokens and httpOnly cookies, rate limiting, automated tests in CI, microservice split with an API gateway.