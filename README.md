# HireFlow -- Job Application Tracking Platform

HireFlow is a job application tracking platform built with React,
Node.js, Express and MongoDB. It helps users organize job applications,
track progress, search and filter records, and review dashboard
analytics.

## Live Links

-   **Frontend:** Add the Vercel URL after frontend deployment.
-   **Backend API:** https://hireflow-1-r5qj.onrender.com
-   **Health check:** https://hireflow-1-r5qj.onrender.com/api/health
-   **GitHub:** https://github.com/chintu-1432/HireFlow

## Features

-   User registration, login and logout.
-   Password hashing with bcryptjs.
-   JWT-based authentication and protected routes.
-   User-specific application records.
-   Create, view, update and delete job applications.
-   Search by company or role.
-   Filter by application status.
-   Dashboard statistics and charts.
-   Upcoming interview information.
-   Profile page.

Application statuses: `Applied`, `Interview`, `Selected`, `Rejected`.

## Technology Stack

**Frontend:** React, Vite, JavaScript, Axios, Recharts, CSS.

**Backend:** Node.js, Express, Mongoose, MongoDB, JSON Web Tokens,
bcryptjs, CORS, dotenv.

**Tools and hosting:** Git, GitHub, Render, Vercel, MongoDB Atlas,
Visual Studio Code.

## Project Structure

``` text
HireFlow/
├── client/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.js
│   │   └── ...
│   ├── .env
│   └── package.json
├── server/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

The `...` represents other frontend source files and folders.

## Architecture

``` text
Browser
   |
React + Vite frontend
   |
   | Axios HTTP requests with JWT
   v
Express REST API
   |
JWT authentication middleware
   |
Authentication and application routes
   |
Mongoose
   |
MongoDB Atlas
```

The frontend communicates with the Express API. Protected requests
include a JWT bearer token. The backend associates application records
with the authenticated user's ID so users can access their own records.

## Local Setup

### Prerequisites

-   Node.js and npm
-   Git
-   MongoDB Atlas account or another MongoDB deployment

### 1. Clone the repository

``` bash
git clone https://github.com/chintu-1432/HireFlow.git
cd HireFlow
```

### 2. Install and configure the backend

``` bash
cd server
npm install
```

Create `server/.env`:

``` env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
```

Use your own credentials. Never commit `.env` files.

Start the backend in development:

``` bash
npm run dev
```

Start using the production script:

``` bash
npm start
```

### 3. Install and configure the frontend

Open a second terminal from the repository root:

``` bash
cd client
npm install
```

Create `client/.env`:

``` env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

``` bash
npm run dev
```

Vite prints the local URL in the terminal (commonly
`http://localhost:5173`).

## Environment Variables

  -----------------------------------------------------------------------
  Variable                Application             Purpose
  ----------------------- ----------------------- -----------------------
  `MONGODB_URI`           Backend                 MongoDB connection
                                                  string

  `JWT_SECRET`            Backend                 Secret used to sign and
                                                  verify JWTs

  `PORT`                  Backend                 Express listening port;
                                                  Render provides this in
                                                  production

  `VITE_API_URL`          Frontend                API base URL, including
                                                  `/api`
  -----------------------------------------------------------------------

For the deployed frontend, set:

``` env
VITE_API_URL=https://hireflow-1-r5qj.onrender.com/api
```

Do not put database credentials or JWT signing secrets in `VITE_`
variables. Frontend variables are included in the browser bundle.

## API Endpoints

Authentication routes are mounted at `/api/auth`; application routes are
mounted at `/api/applications`.

  -------------------------------------------------------------------------------
  Method            Endpoint                  Purpose           Authentication
  ----------------- ------------------------- ----------------- -----------------
  `GET`             `/api/health`             Health check      No

  `POST`            `/api/auth/register`      Register a user   No

  `POST`            `/api/auth/login`         Log in a user     No

  `GET`             `/api/applications`       List the current  Yes
                                              user's            
                                              applications      

  `POST`            `/api/applications`       Create an         Yes
                                              application       

  `PUT`             `/api/applications/:id`   Update an         Yes
                                              application       

  `DELETE`          `/api/applications/:id`   Delete an         Yes
                                              application       
  -------------------------------------------------------------------------------

Protected routes expect:

``` http
Authorization: Bearer <JWT>
```

The precise request fields and validation rules are defined in the
backend route and model files.

## Application Data Model

  Field             Description
  ----------------- -----------------------------------------------
  `userId`          ID of the user who owns the record
  `company`         Company name
  `role`            Job role or position
  `location`        Job location; defaults to `Not specified`
  `status`          Application status
  `appliedDate`     Date recorded; defaults to the current date
  `interviewDate`   Interview date; defaults to `null`
  `notes`           Additional notes; defaults to an empty string
  Timestamps        Mongoose `createdAt` and `updatedAt` fields

## Deployment

### Backend -- Render

The backend is deployed as a Render Web Service.

  Setting          Value
  ---------------- ------------------------------
  Repository       `chintu-1432/HireFlow`
  Branch           `main`
  Root Directory   `server`
  Runtime          Node
  Build Command    `npm install`
  Start Command    `npm start`
  Instance         Free (selected during setup)

Set these variables in the Render service environment:

-   `MONGODB_URI`
-   `JWT_SECRET`

Render provides `PORT` for the running service. The backend listens on
`process.env.PORT || 5000`.

**Backend URL:** https://hireflow-1-r5qj.onrender.com

**Health endpoint:** https://hireflow-1-r5qj.onrender.com/api/health

### Database -- MongoDB Atlas

The backend connects to MongoDB Atlas. Ensure the Atlas database user
has the required permissions and that the Atlas network access list
allows the Render service to connect.

A broad access entry such as `0.0.0.0/0` permits connections from any IP
address. If used for initial deployment, understand the security
implications. For production, restrict network access as much as the
hosting setup allows, use a strong database password, and keep the
connection string secret.

### Frontend -- Vercel

Import the GitHub repository into Vercel and configure the frontend
project:

  Setting            Value
  ------------------ ------------------------
  Repository         `chintu-1432/HireFlow`
  Root Directory     `client`
  Framework Preset   Vite
  Build Command      `npm run build`
  Output Directory   `dist`
  Install Command    `npm install`

Add this Vercel environment variable:

``` env
VITE_API_URL=https://hireflow-1-r5qj.onrender.com/api
```

Deploy the project, then add the generated Vercel URL to the Live Links
section. If the deployed frontend origin changes, ensure the backend
CORS configuration permits that origin.

## Testing Checklist

These application flows were reported as working during development:

-   [x] User registration
-   [x] User login and logout
-   [x] Add an application
-   [x] Edit an application
-   [x] Delete an application
-   [x] Search by company
-   [x] Filter by status
-   [x] Analytics charts
-   [x] Upcoming interviews
-   [x] User data isolation check

Repeat these checks against the deployed frontend and backend. Also test
the health endpoint and use a fresh browser session.

## Troubleshooting

### MongoDB Atlas connection fails

-   Confirm `MONGODB_URI` is set in Render and points to the intended
    Atlas cluster.
-   Confirm the Atlas database username and password.
-   URL-encode special characters in the password when embedded in the
    connection string.
-   Check the Atlas cluster status and network access list.
-   Review Render logs for the specific MongoDB connection error.

### Frontend cannot reach the backend

-   Confirm `VITE_API_URL` ends with `/api` and points to the deployed
    backend.
-   Redeploy Vercel after changing environment variables.
-   Inspect the browser console and network requests.
-   Confirm backend CORS allows the deployed frontend origin.

### First request is slow

Render free instances may spin down after inactivity and take time to
respond to the next request.

## Security Notes

-   Never commit `.env` files, database credentials, JWT secrets or
    access tokens.
-   Keep `MONGODB_URI` and `JWT_SECRET` in backend environment settings
    only.
-   Use HTTPS for deployed frontend and API traffic.
-   Use strong database credentials and least-privilege database
    permissions.
-   Restrict MongoDB network access as much as the hosting environment
    allows.
-   Validate and authorize data-changing requests on the backend.

## Known Limitations

-   Render free instances may spin down after inactivity, which can
    delay the first request.
-   The frontend production URL must be added here after Vercel
    deployment.
-   Automated test coverage and further limitations should be documented
    as they are added or discovered.

## AI and Development Tool Usage

Code0 and ChatGPT were used as development support tools for guidance,
debugging assistance and understanding implementation steps.

Before submission, update this section with the specific tasks for which
you personally used Code0 (such as code suggestions, component
generation, debugging or refactoring). Only claim tasks that accurately
reflect your use. Review and understand all suggested code before
submitting the project.

## Screenshots

Add screenshots of the final application here. Suggested screenshots:

1.  Login and registration
2.  Main dashboard
3.  Applications list with search and filters
4.  Add/edit application form
5.  Analytics charts
6.  Upcoming interviews
7.  Profile page

Example:

``` md
<img width="1276" height="881" alt="image" src="https://github.com/user-attachments/assets/2744b5d4-abc8-4005-abca-c75e1e01d511" />
<img width="1857" height="917" alt="Screenshot 2026-12-12 003758" src="https://github.com/user-attachments/assets/e8821eb1-2b68-4352-9ee2-22fce8b5cebd" />

<img width="1855" height="915" alt="Screenshot 2026-12-12 003909" src="https://github.com/user-attachments/assets/0dfbee50-863f-4c81-9532-247b918ed5f3" />

```

## Future Improvements

-   Automated backend and frontend tests.
-   More detailed input validation and error handling.
-   Pagination for large application lists.
-   Export applications to CSV or PDF.
-   Email or in-app interview reminders.
-   More detailed analytics and reporting.

## Author

**Appaneni Mallaiah Chowdary**

GitHub: https://github.com/chintu-1432

------------------------------------------------------------------------

For issues or suggestions, open an issue in the GitHub repository.
