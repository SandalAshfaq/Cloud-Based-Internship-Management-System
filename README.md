# Cloud-Based University Internship Management System

A web-based platform developed to simplify and manage the university internship process by connecting students, teachers, companies, and administrators through a centralized system.

## Project Overview

The **Cloud-Based University Internship Management System** is a cloud-deployed web application developed as a semester project for the Cloud Computing Lab at the University of Engineering and Technology (UET), Mardan.

The system provides a centralized platform where students can manage their internships, companies can monitor interns, teachers can supervise student progress, and administrators can manage the overall system.

## Key Features

### Student Module
- Student registration and login.
- Manage student profile.
- View and manage internship offer letters.
- Submit attendance using check-in and check-out.
- Apply for leave.
- Submit weekly internship reports.
- Request recommendation letters.
- Track internship progress.

### Company Module
- Company registration and login.
- Generate internship offer letters.
- Manage interns.
- Verify student attendance.
- Review leave applications.
- Track internship progress.
- Manage recommendation letters.
- Generate completion certificates.

### Teacher Module
- Monitor student internships.
- Verify internship offer letters.
- Review weekly reports.
- Monitor student attendance.
- Manage recommendation requests.
- Track student progress.

### Admin Module
- Manage students and companies.
- Monitor internship activities.
- Manage system records.
- View reports and dashboard statistics.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | JWT, bcryptjs |
| Cloud Platform | Amazon Web Services (AWS) |
| Cloud Compute | Amazon EC2 |
| Database Hosting | Amazon RDS |
| Web Server | Nginx |
| Process Management | PM2 |
| Version Control | Git and GitHub |

## AWS Deployment Architecture

The application is deployed using AWS cloud infrastructure.

- **Amazon EC2:** Hosts the application backend and frontend deployment.
- **Amazon RDS:** Provides managed MySQL database hosting.
- **Nginx:** Serves the frontend and forwards API requests to the backend.
- **PM2:** Keeps the Node.js backend process running.

### Application Flow

```text
             Users
               |
               v
          Web Browser
               |
               v
          Nginx Server
               |
        +------+------+
        |             |
        v             v
   React Frontend  Express API
                       |
                       v
                 MySQL Database
                  (Amazon RDS)
```

## Project Structure

```text
Internship-Management-System/
│
├── backend/
│   ├── config/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── Cloud_based_Insternship_Management_Project.docx
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SandalAshfaq/Cloud-Based-Internship-Management-System.git
```

```bash
cd Cloud-Based-Internship-Management-System
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your own database credentials and application secrets.

Example:

```env
PORT=5000
DB_HOST=your_database_host
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=internship_management
JWT_SECRET=your_own_secret
```

Configure the database connection according to `backend/config/db.js`.

### 3. Database Setup

Create a MySQL database and import the SQL schema provided in:

```text
backend/database/schema.sql
```

### 4. Start the Backend

```bash
npm start
```

Use the start script defined in `backend/package.json`.

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will display its local URL in the terminal.

## Live Deployment

**Deployed Application:** http://16.170.227.164

*Note: The application URL depends on the availability of the AWS EC2 instance and its public IP address.*

## Project Information

- **University:** University of Engineering and Technology, Mardan
- **Department:** Computer Science
- **Course:** CS-417L – Cloud Computing Lab
- **Semester:** 7th Semester, Fall 2026
- **Project Type:** Semester Project

## Project Developers

- **Sandal Ashfaq** – 23MDBCS426
- **Manal Shahid** – 23MDBCS392

## Future Improvements

- Integration of Amazon S3 for document and file storage.
- Integration of Amazon CloudWatch for application monitoring.
- Enhanced security and performance optimization.
- Additional reporting and analytics features.

## License

This project was developed for academic and educational purposes.

## Project Screenshots

### Student Dashboard
![Student Dashboard](screenshots/student-dashboard.png)

### Company Dashboard
![Company Dashboard](screenshots/company-dashboard.png)

### Teacher Dashboard
![Teacher Dashboard](screenshots/teacher-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)