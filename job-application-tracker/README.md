# Job Application Tracker

A full-stack web application for managing job applications, tracking application progress, and monitoring job-search activities from one centralized dashboard.

## Overview

Job Application Tracker helps users organize their job search, maintain application records, and monitor their progress through different recruitment stages.

The application provides secure authentication, user-specific application management, and dashboard statistics.

## Screenshots

### Login
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Applications
![Applications](screenshots/application.png)

### Application Form
![Application Form](screenshots/applicationForm.png)

## Features

### Authentication and Security
- User registration and login.
- JWT-based access authentication.
- Secure refresh-token rotation.
- HTTP-only refresh-token cookies.
- CSRF protection for sensitive authentication operations.
- Protected routes and user-specific resource ownership.

### Application Management
- Create job applications.
- View and manage application records.
- Update application details.
- Track application statuses.
- Delete applications.
- Record application activities.

### Dashboard
- Application statistics.
- Application status breakdown.
- Job-search progress monitoring.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- Prisma ORM
- PostgreSQL
- JSON Web Tokens (JWT)
- Zod

### Deployment
- Render

## Architecture

The backend follows a modular monolith architecture with a layered, feature-based structure.

Responsibilities are separated into:
- Routes
- Controllers
- Services
- Middleware
- Configuration
- Database access

The frontend uses a feature-based structure with centralized authentication state and reusable components.

## Project Structure

```text
job-application-tracker/
├── src/
│   ├── config/
│   ├── lib/
│   ├── middlewares/
│   ├── modules/
│   │   ├── auth/
│   │   ├── applications/
│   │   └── dashboard/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
├── client/
│   └── src/
│       ├── auth/
│       ├── components/
│       ├── features/
│       ├── pages/
│       └── ...
│
└── README.md
```

## Environment Variables

### Backend

Create a `.env` file in the backend root directory.

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secure_jwt_secret
CSRF_SECRET=your_secure_csrf_secret
```

### Frontend

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Never commit environment files or expose production credentials.

## Installation and Setup

### Prerequisites
- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/FrankTopzy/node-practice26.git
```

### 2. Navigate to the backend

```bash
cd node-practice26/job-application-tracker
```

### 3. Install backend dependencies

```bash
npm install
```

### 4. Configure backend environment variables

Create a `.env` file in the backend root directory and provide the required environment variables.

### 5. Generate Prisma Client

```bash
npm run build
```

### 6. Apply database migrations

```bash
npx prisma migrate deploy
```

For local development, use the appropriate Prisma migration workflow when creating new migrations.

### 7. Start the backend development server

```bash
npm run dev
```

The backend runs on `http://localhost:5000` by default.

### 8. Install frontend dependencies

Open another terminal:

```bash
cd node-practice26/job-application-tracker/client
npm install
```

### 9. Configure frontend environment variables

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 10. Start the frontend development server

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

## API Overview

Base URL:

```text
/api/v1
```

| Resource | Endpoint | Method |
|---|---|---|
| Authentication | `/auth/register` | POST |
| Authentication | `/auth/login` | POST |
| Authentication | `/auth/refresh` | POST |
| Authentication | `/auth/logout` | POST |
| Applications | `/applications` | GET, POST |
| Applications | `/applications/:applicationId` | GET, PATCH, DELETE |
| Dashboard | `/dashboard` | GET |

## Application Statuses

Applications can progress through these statuses:

- Wishlist
- Applied
- Assessment
- Interview
- Offer
- Rejected
- Withdrawn

## Testing

The backend includes automated tests covering authentication, refresh-token handling, logout, and CSRF protection.

## Live Application

- Frontend: https://job-application-tracker-client-gvjz.onrender.com
- Backend: https://job-application-tracker-api-7ip7.onrender.com
- Health check: https://job-application-tracker-api-7ip7.onrender.com/health

## Security Considerations

- Passwords are hashed before storage.
- Access tokens have limited lifetimes.
- Refresh tokens are stored as hashes in the database.
- Refresh tokens are delivered through HTTP-only cookies.
- CSRF protection is applied to sensitive authentication operations.
- Application records are scoped to their owners.
- Environment secrets are kept outside source control.

## Future Improvements

- Email integration for automatically detecting job applications.
- Interview scheduling and reminders.
- Enhanced application analytics.
- Additional dashboard visualizations.

## Author

**Temitope Adeoye**

- GitHub: https://github.com/FrankTopzy
- Portfolio: https://temitope-adeoye.vercel.app

---

Built as a full-stack project focused on secure authentication, reliable backend architecture, and practical application management.