# Vehicle Service Management System - Folder Structure Setup

This plan proposes the initial folder structure for the Vehicle Service Management System, incorporating a MERN stack setup (React frontend + Node.js/MongoDB backend) with role-based features as outlined in the requirements.

## User Review Required

Please review the proposed folder structure below. Once you approve, I will proceed to initialize the actual folders and setup the base React (via Vite) and Node.js projects.

## Proposed Changes

I will create two main directories `frontend` and `backend` inside your workspace `d:\Garage\vehicle-service-management`, and initialize them with the following structure:

### Backend Structure
The backend will be initialized using `npm init` and will be structured using the MVC pattern.

```text
backend/
├── config/             # Database and environment configurations
│   └── db.js
├── controllers/        # Business logic for routes
│   ├── authController.js
│   ├── vehicleController.js
│   └── jobController.js
├── middleware/         # Custom middlewares (e.g., JWT Auth, Multer)
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── uploadMiddleware.js
├── models/             # Mongoose schemas
│   ├── User.js
│   ├── Vehicle.js
│   └── Job.js
├── routes/             # Express API routes
│   ├── authRoutes.js
│   ├── vehicleRoutes.js
│   └── jobRoutes.js
├── utils/              # Helper functions (e.g., time calculations)
├── uploads/            # Temporary/Permanent storage for uploaded job cards via Multer
├── .env                # Environment variables (DB URI, JWT Secret)
├── index.js            # Main entry point of the server
└── package.json        # Node.js dependencies
```

### Frontend Structure
The frontend will be initialized using `Vite` with the React template for better performance.

```text
frontend/
├── public/             # Static public assets
├── src/
│   ├── assets/         # Images, global styles, etc.
│   ├── components/     # Reusable UI components
│   │   ├── Layout/     # Sidebar, Header, etc.
│   │   ├── Auth/       # Login forms, etc.
│   │   ├── Dashboard/  # Dashboard widgets
│   │   └── Shared/     # Buttons, Modals, Inputs
│   ├── context/        # React Context for global state management
│   │   └── AuthContext.jsx
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Full page components corresponding to routes
│   │   ├── Login.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── VehicleCheckIn.jsx  # For Security Guard
│   │   ├── AdvisorAssignment.jsx # For Receptionist
│   │   ├── ServiceStatus.jsx   # For Service Advisor
│   │   └── Reports.jsx
│   ├── services/       # API call handlers (Axios/Fetch)
│   │   └── api.js
│   ├── utils/          # Frontend utility functions
│   ├── App.jsx         # Main App component (Routing setup)
│   ├── index.css       # Global styles
│   └── main.jsx        # Entry point for React
├── .env                # Environment variables (API Base URL)
├── package.json        # React dependencies
└── vite.config.js      # Vite configuration
```

## Verification Plan

- [ ] Run `npm init -y` in the `backend` and install base dependencies (Express, Mongoose, Multer, etc.).
- [ ] Create the backend folder structure.
- [ ] Run `npx create-vite@latest frontend --template react` for the frontend in non-interactive mode.
- [ ] Install frontend dependencies (`react-router-dom`, `axios`, etc.).
- [ ] Verify both applications can start.
