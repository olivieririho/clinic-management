# Clinic Appointment Management System

A simple clinic management system for Nyarugenge District, built with Node.js, Express, MySQL, and vanilla HTML/CSS/JavaScript.

## Features
- User login with password hashing
- Patient CRUD management
- Doctor CRUD management
- Appointment booking with double-book prevention
- Daily appointment report
- Dashboard summary view
- Responsive UI with sidebar navigation

## Setup
1. Create the MySQL database:
   - Import `backend/sql/clinic_db.sql` into MySQL.
2. Install backend dependencies:
   - `cd backend`
   - `npm install`
3. Update MySQL connection values if needed in `backend/db.js` or via environment variables:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`
4. Start backend server:
   - `npm start`
5. Open the frontend pages in a browser:
   - `frontend/index.html`

## Default credentials
- Username: `admin`
- Password: `admin123`
