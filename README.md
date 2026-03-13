# Complaint Management System

A full-stack web application for managing resident complaints in a housing community. This repository contains a Next.js frontend (app) and an Express.js backend (API) using PostgreSQL with Sequelize.

This README documents the project structure, technologies used, setup instructions, testing guidance, security notes, and developer workflows so contributors can get started quickly.

---

## Table of contents
- Project overview
- High-level architecture
- Folder layout and responsibilities
- Technology stack
- Environment & configuration
- Local setup and run
- Testing strategy and how I tested
- Security notes (minimal hardening applied)
- Useful commands
- Contributing
- License

---

## Project overview

This application allows residents to register, submit complaints (with categories, priority, and optional attachments), and track progress. Admins and staff can view, assign, and update complaints. The project is split into a frontend (Next.js app) and a backend (Express API) that talks to a PostgreSQL database via Sequelize.

## High-level architecture

- Frontend: Next.js (app router) with TypeScript, React Context for auth and complaint state.
- Backend: Node.js + Express providing REST endpoints and using Sequelize to interact with PostgreSQL.
- Authentication: JWT tokens issued by backend; frontend stores token in localStorage for API calls.

## Folder layout (what each folder holds)

- Root
   - `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.mjs` — frontend project config and scripts

- `app/` — Next.js app (pages/route handlers, global layout and styles). The entry point shows `LoginPage` or the appropriate portal based on user role.

- `components/` — All React UI components grouped by feature:
   - `auth/` — `login-page.tsx`, `login-form.tsx`, `signup-form.tsx` (signup now collects `firstName`, `lastName`, `phone`).
   - `resident/` — complaint form, list, detail, feedback components.
   - `admin/` — admin dashboard, assignment dialogs, analytics.
   - `ui/` — shared UI primitives from Shadcn/ui (buttons, modal, input, etc.).

- `context/` — React contexts for `AuthContext` and `ComplaintsContext` that manage state and provide hooks (`use-auth`, `use-complaints`).

- `hooks/` — small reusable hooks (mobile detection, toast, etc.).

- `public/` — static assets (logo, background screenshots). Note: images used by the app should be referenced from `/public` (I moved the login background to `public/screenshot.png`).

- `backend/` — Express API server. Important files and folders:
   - `server.js` — main server entry; sets up middleware, routes, and minimal security headers.
   - `controllers/` — business logic (auth, complaints, categories, analytics).
   - `routes/` — route definitions mapping to controllers.
   - `models/` — Sequelize models (`user.js`, `complaint.js`, `category.js`, etc.). Password hashing with bcrypt is implemented in the `User` model hooks.
   - `migrations/` — Sequelize migrations for schema changes.
   - `seeders/` — optional seed data for development.
   - `middleware/index.js` — authentication middleware (reads `Authorization: Bearer <token>` and falls back to a dev mock when needed), error handler.
   - `test-api.ps1`, `test-complaints-db.js` — small scripts to exercise the API and DB.

- `styles/` and `app/globals.css` — global Tailwind and project styles.

## Technology stack

- Frontend: Next.js 16 (app router), React, TypeScript, Tailwind CSS, Shadcn/ui + Radix primitives
- Backend: Node.js, Express.js, Sequelize ORM, PostgreSQL
- Auth: JWT + bcrypt
- Dev tools: pnpm, ESLint, Prettier (optional), nodemon for backend dev

## Environment and configuration

- Backend expects environment variables (place `backend/.env`). Minimal set used in development:

   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
   - `JWT_SECRET` (set to a secure value in production)
   - `PORT` (default 5000)
   - `NODE_ENV=development`

- Frontend can use `NEXT_PUBLIC_API_URL` to point API requests to a non-default backend (defaults to `http://localhost:5000`).

Include an `.env.example` in the repo (recommended) listing required keys without real secrets.

## Local setup and run (developer quickstart)

1. Install dependencies (root and backend):

```bash
pnpm install
cd backend
pnpm install
cd ..
```

2. Prepare the database (Postgres) and run migrations (backend):

```bash
cd backend
pnpm run db:migrate
pnpm run db:seed   # optional
cd ..
```

3. Start backend (API):

```bash
cd backend
pnpm run dev
# server listens on http://localhost:5000
```

4. Start frontend (Next dev):

```bash
pnpm run dev
# open http://localhost:3000
```

Notes:
- The app uses localStorage to store the JWT token under `complaint_token` and user info under `complaint_user`.
- If you change the login background or other static assets, place them under `/public` and reference them via `/your-file-name.png`.

## Testing strategy & what I ran

- Manual API smoke tests: I used small Node and PowerShell scripts (see `backend/test-api.ps1`) to exercise `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/complaints`, and `/api/categories`.
- Manual E2E check (recommended):
   1. Start backend and frontend. 2. Register a new user via the UI (first/last name + +251 phone). 3. Login. 4. Submit a complaint from the resident portal. 5. Confirm the complaint appears immediately in "Your Complaints".
- Automated tests (recommended next step): use Jest + Supertest to add a few integration tests targeting `POST /api/auth/register`, `POST /api/auth/login`, and `POST /api/complaints`.

What I ran while working on this repository:
- Started backend server and executed the included `test-api.ps1` script (PowerShell) to validate endpoints.
- Executed direct Node.js HTTP requests to validate register/login flows and JWT issuance.

## Security notes (minimal, non-functional changes made)

I applied small, non-invasive security improvements to `backend/server.js`:

- Set basic security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and a conservative `Content-Security-Policy` for development.
- Middleware: the `authenticate` middleware reads JWT from `Authorization: Bearer <token>` to set `req.user`; in development it falls back to a safe mock. In production ensure the dev fallback is removed.
- Passwords are hashed using `bcrypt` in the Sequelize `User` model hooks.

Recommendations (to harden before production):

- Use HTTPS in production and enable secure cookie flags if switching to cookies for tokens.
- Store JWT secret in a secure vault or environment settings; rotate secrets periodically.
- Consider using httpOnly, secure cookies for tokens (mitigates XSS token theft) and CSRF protections if using cookies.
- Add input validation on all endpoints (server already uses validation in some controllers; review and extend where needed).
- Restrict CORS origins for production.

## Useful commands

- Start backend (dev): `cd backend && pnpm run dev`
- Start frontend (dev): `pnpm run dev`
- Run backend API smoke tests: `cd backend && ./test-api.ps1` (PowerShell)
- Run DB migration: `cd backend && pnpm run db:migrate`
- Run DB seed: `cd backend && pnpm run db:seed`

## Cleanup and repo hygiene

- Add these entries to `.gitignore` if not already present:

```
.next/
node_modules/
.env
*.log
Thumbs.db
.DS_Store
public/screenshot(2).png
```

Note: I moved the login background into `public/screenshot.png` and created an alias to `public/screenshot(2).png` to avoid 404s when older references existed.

## What I changed while working on this project (summary)

- Added first/last name and Ethiopian phone support to the signup flow (frontend + backend).
- Persisted JWT token on login/signup and attached `Authorization: Bearer <token>` to complaint API calls so complaints are linked to the authenticated user.
- Adjusted the backend `authenticate` middleware to read JWT tokens when present (still falls back to mock in dev).
- Updated `login-page.tsx` to use an image from `/public` as a background and copied the provided screenshot into `public/screenshot.png`.
- Applied minimal security headers in `backend/server.js`.

## Contributing

Please follow the usual GitHub flow:

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make changes and run tests
4. Open a pull request with a clear description

## License

This project is licensed under the ISC License.

---

If you want, I can also:
- Add a minimal `env.example` file,
- Create basic Jest + Supertest API tests,
- Update `.gitignore` and remove build caches like `.next/` from the workspace,
- Or produce a short developer onboarding checklist in a separate `DEVELOPING.md`.

Which of these do you want me to do next?
# Complaint Management System

A full-stack web application for managing resident complaints in a housing community. Built with Next.js (frontend) and Node.js/Express (backend) with PostgreSQL database.

## Project Structure

```
senior project/
├── app/                          # Next.js frontend application
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout component
│   └── page.tsx                 # Home page with role-based routing
├── backend/                      # Express.js backend API
│   ├── config/
│   │   └── config.json          # Database configuration
│   ├── controllers/             # Business logic controllers
│   │   ├── analyticsController.js
│   │   ├── categoryController.js
│   │   ├── feedbackController.js
│   │   └── auth/
│   │       └── ...
│   ├── middleware/
│   │   └── index.js             # Custom middleware
│   ├── migrations/              # Database migrations
│   │   ├── 20251212094446-create-user.js
│   │   ├── 20251212094559-create-category.js
│   │   ├── 20251212094636-create-complaint.js
│   │   ├── 20251212094717-create-assignment.js
│   │   ├── 20251212094743-create-feedback.js
│   │   └── 20251212105805-add-attachments-to-complaints.js
│   ├── models/                  # Sequelize database models
│   │   ├── assignment.js
│   │   ├── category.js
│   │   ├── complaint.js
│   │   ├── feedback.js
│   │   ├── index.js
│   │   ├── user.js
│   │   ├── Complaint/
│   │   └── User/
│   ├── routes/                  # API route definitions
│   │   ├── analytics.js
│   │   ├── auth.js
│   │   ├── categories.js
│   │   ├── complaints.js
│   │   ├── feedback.js
│   │   ├── auth/
│   │   └── complaints/
│   ├── seeders/                 # Database seed data
│   │   └── 20240101-demo-data.js
│   ├── utils/                   # Utility functions
│   ├── check-schema.js          # Schema validation script
│   ├── debug.js                 # Debug utilities
│   ├── diagnostics.ps1          # PowerShell diagnostics
│   ├── package.json             # Backend dependencies
│   ├── server.js                # Main server file
│   ├── test-api.ps1             # API testing script
│   └── test-complaints-db.js    # Database testing script
├── components/                  # React components
│   ├── admin/                   # Admin-specific components
│   │   ├── admin-dashboard.tsx
│   │   ├── analytics-reports.tsx
│   │   ├── assign-complaint-dialog.tsx
│   │   └── complaints-management.tsx
│   ├── auth/                    # Authentication components
│   │   ├── login-form.tsx
│   │   ├── login-page.tsx
│   │   └── signup-form.tsx
│   ├── resident/                # Resident-specific components
│   │   ├── complaint-detail.tsx
│   │   ├── complaint-form.tsx
│   │   ├── complaint-list.tsx
│   │   ├── feedback-form.tsx
│   │   └── resident-portal.tsx
│   ├── ui/                      # Reusable UI components (Shadcn/ui)
│   │   ├── accordion.tsx
│   │   ├── alert-dialog.tsx
│   │   ├── alert.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── calendar.tsx
│   │   ├── card.tsx
│   │   ├── chart.tsx
│   │   ├── checkbox.tsx
│   │   ├── collapsible.tsx
│   │   ├── command.tsx
│   │   ├── context-menu.tsx
│   │   ├── dialog.tsx
│   │   ├── drawer.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── empty.tsx
│   │   ├── field.tsx
│   │   ├── form.tsx
│   │   ├── hover-card.tsx
│   │   ├── input-group.tsx
│   │   ├── input-otp.tsx
│   │   ├── input.tsx
│   │   ├── item.tsx
│   │   ├── kbd.tsx
│   │   ├── label.tsx
│   │   ├── menubar.tsx
│   │   ├── navigation-menu.tsx
│   │   ├── pagination.tsx
│   │   ├── popover.tsx
│   │   ├── progress.tsx
│   │   ├── radio-group.tsx
│   │   ├── resizable.tsx
│   │   ├── scroll-area.tsx
│   │   ├── select.tsx
│   │   ├── separator.tsx
│   │   ├── skeleton.tsx
│   │   ├── slider.tsx
│   │   ├── switch.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   ├── textarea.tsx
│   │   ├── toast.tsx
│   │   ├── toggle-group.tsx
│   │   ├── toggle.tsx
│   │   ├── tooltip.tsx
│   │   └── ...
│   └── theme-provider.tsx       # Theme provider component
├── context/                     # React context providers
│   ├── auth-context.tsx         # Authentication state management
│   └── complaints-context.tsx   # Complaints state management
├── hooks/                       # Custom React hooks
│   ├── use-auth.ts              # Authentication hook
│   ├── use-complaints.ts        # Complaints management hook
│   └── use-mobile.ts            # Mobile detection hook
│   └── use-toast.ts             # Toast notifications hook
├── lib/                         # Utility libraries
│   └── utils.ts                 # General utility functions
├── public/                      # Static assets
│   └── styles/
│       └── globals.css          # Additional global styles
├── styles/                      # Additional styles
│   └── globals.css              # Global CSS overrides
├── components.json              # Shadcn/ui configuration
├── next-env.d.ts               # Next.js TypeScript declarations
├── next.config.mjs             # Next.js configuration
├── package.json                # Frontend dependencies and scripts
├── pnpm-lock.yaml              # Package manager lock file
├── postcss.config.mjs          # PostCSS configuration
└── tsconfig.json               # TypeScript configuration
```

## Features

### User Roles
- **Admin**: Manage complaints, assign tasks, view analytics, handle feedback
- **Resident**: Submit complaints, track status, provide feedback

### Core Functionality
- User authentication and authorization
- Complaint submission with categories and priorities
- Real-time complaint status tracking
- Admin dashboard with complaint management
- Analytics and reporting
- Feedback system
- File attachments support
- Responsive design

## Technology Stack

### Frontend
- **Framework**: Next.js 16 with TypeScript
- **UI Library**: Shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Forms**: React Hook Form with validation
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT tokens with bcrypt hashing
- **Validation**: Express Validator
- **CORS**: Configured for cross-origin requests

### Development Tools
- **Package Manager**: pnpm
- **Database Migration**: Sequelize CLI
- **Development Server**: Nodemon for backend hot reload
- **Linting**: ESLint
- **Type Checking**: TypeScript

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- pnpm package manager

### Installation

1. **Clone and navigate to the project directory**
   ```bash
   cd "senior project"
   ```

2. **Install frontend dependencies**
   ```bash
   pnpm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pnpm install
   cd ..
   ```

4. **Set up PostgreSQL database**
   - Create a database named `complaint_system`
   - Update database credentials in `backend/.env` if needed

5. **Run database migrations**
   ```bash
   cd backend
   pnpm run db:migrate
   ```

6. **Seed the database (optional)**
   ```bash
   pnpm run db:seed
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   pnpm run dev
   ```
   Server will run on http://localhost:5000

2. **Start the frontend (in a new terminal)**
   ```bash
   pnpm run dev
   ```
   Frontend will run on http://localhost:3000

### Available Scripts

#### Frontend Scripts (root directory)
- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run start` - Start production server
- `pnpm run lint` - Run ESLint

#### Backend Scripts (backend directory)
- `pnpm run dev` - Start development server with hot reload
- `pnpm run start` - Start production server
- `pnpm run db:migrate` - Run database migrations
- `pnpm run db:reset` - Reset database (undo all migrations, migrate, seed)
- `pnpm run db:seed` - Seed database with demo data

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Complaints
- `GET /api/complaints` - Get all complaints (filtered by role)
- `POST /api/complaints` - Create new complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard statistics
- `GET /api/analytics/reports` - Get detailed reports

### Feedback
- `GET /api/feedback` - Get all feedback
- `POST /api/feedback` - Submit feedback

### Health Check
- `GET /api/health` - Server health status

## Database Schema

### Users
- id (Primary Key)
- name
- email (Unique)
- password (Hashed)
- role (admin/resident)
- createdAt, updatedAt

### Categories
- id (Primary Key)
- name
- description
- createdAt, updatedAt

### Complaints
- id (Primary Key)
- title
- description
- status (open/assigned/in-progress/resolved/rejected)
- priority (low/medium/high)
- location
- attachments (JSON array)
- userId (Foreign Key)
- categoryId (Foreign Key)
- assignedTo (Foreign Key to User)
- createdAt, updatedAt

### Assignments
- id (Primary Key)
- complaintId (Foreign Key)
- assignedTo (Foreign Key to User)
- assignedBy (Foreign Key to User)
- notes
- createdAt, updatedAt

### Feedback
- id (Primary Key)
- userId (Foreign Key)
- complaintId (Foreign Key)
- rating
- comments
- createdAt, updatedAt

## Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=complaint_system
DB_USER=postgres
DB_PASSWORD=admin

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_12345_change_this
JWT_EXPIRE=7d

# App Configuration
NODE_ENV=development
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

## Testing

### Database Testing
```bash
cd backend
node test-complaints-db.js
```

### API Testing
```bash
cd backend
./test-api.ps1
```

## Deployment

### Frontend Deployment
The Next.js app can be deployed to Vercel, Netlify, or any static hosting service.

### Backend Deployment
The Express server can be deployed to Heroku, Railway, DigitalOcean App Platform, or any Node.js hosting service.

### Database
Use a managed PostgreSQL service like:
- Supabase
- Railway
- PlanetScale
- AWS RDS

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

This project is licensed under the ISC License.