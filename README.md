# Student Project Submission Portal

A web application where students upload project files and faculty review them and give marks.

## Features
- Student and faculty registration and login (JWT tokens, hashed passwords)
- Faculty can create assignments
- Students can upload project files (PDF, DOC, DOCX, ZIP, PPT, PPTX, max 10 MB)
- Students can view submission status, marks and comments
- Faculty dashboard to review submissions and give marks

## Technologies
HTML, CSS, JavaScript, Node.js, Express, MySQL, Multer, bcryptjs, jsonwebtoken

## Project structure
- `frontend/` - the pages users see (login, register, student and faculty dashboards)
- `backend/` - Express server and API routes
- `database/` - `schema.sql` with the table definitions

## How to run locally
1. Install Node.js and MySQL.
2. Run the commands in `database/schema.sql` in MySQL.
3. In the `backend` folder, create a file named `.env` containing these settings: DB_HOST=localhost, DB_USER=root, DB_PASSWORD=your_mysql_password, DB_NAME=student_portal, JWT_SECRET=your_secret_key, PORT=5000 (one per line).
4. In the `backend` folder, run `npm install` and then `npm run dev`.
5. Open `http://localhost:5000` in a browser.

## Planned AWS deployment
- EC2 to run the backend
- RDS (MySQL) for the database
- S3 to store uploaded files

## Learning outcomes
Authentication, file uploads, REST APIs, SQL, role-based access, and cloud architecture.