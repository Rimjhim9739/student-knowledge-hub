🎓 Student Knowledge Hub

A full-stack student learning platform designed to help students access study materials, manage notes, ask questions, and collaborate through an organized digital learning space.

🌟 About the Project

Student Knowledge Hub is a web application that provides a centralized platform for students and administrators to organize academic resources and support collaborative learning.

The project aims to make educational materials easier to access, manage, and share.

✨ Key Features

Student Registration and Login: Students can create accounts and securely sign in.

Study Notes: Access, submit, and manage educational notes.

Previous Year Questions: Organize and access study resources.

Doubt Resolution: Post questions, view answers, and participate in discussions.

Admin Dashboard: Administrators can add, edit, and remove notes and questions.

Material Uploads: Support for sharing study materials.

Team Access: Separate administrator accounts with individual login credentials.

Likes and Comments: Students can participate in learning discussions.

🛠️ Technology Stack

Technology

Purpose

React

Frontend user interface

JavaScript

Application logic

HTML5

Page structure

CSS3

Styling and responsive design

Node.js

Backend runtime

Express.js

Backend API

MongoDB

Database

Mongoose

Database integration

Vite

Frontend development and build

🚀 Getting Started

Prerequisites

Node.js

npm

MongoDB Atlas account or local MongoDB installation

Installation

1. Clone the repository

git clone https://github.com/Rimjhim9739/student-knowledge-hub.git

2. Open the project folder

cd student-knowledge-hub

3. Install dependencies

npm install

4. Configure environment variables
Create a .env file in the project root directory and add the required environment variables: MONGODB_URI and JWT_SECRET.

Add your MongoDB connection string to MONGODB_URI and configure a secure JWT_SECRET.

5. Start the development server

npm run dev

Production Build

Create the production frontend build:

npm run build

Start the application:

npm start

🗄️ Database Configuration

This project supports MongoDB Atlas.

Create a free cluster in MongoDB Atlas.

In Database Access, create a database user.

In Network Access, allow your current IP address.

Select Connect → Drivers, choose Node.js, and copy the connection string.

Add the connection string to MONGODB_URI in your .env file.

Keep studentKnowledgeHub as the database name.

Set JWT_SECRET to a long, random value.

Important: Never commit .env files, passwords, database credentials, or secret keys to GitHub.

Database Collections

The application uses the studentKnowledgeHub database.

The following collections are used:

notes – Study notes

questions – Questions and their answers

students – Registered student accounts

admins – Administrator accounts

comments – Note comments

The server creates starter notes and questions when the database is empty.

Database Health Check

The development API uses port 3001 by default.

Check the database connection at:

http://localhost:3001/api/health

The database status should show connected when Atlas is connected.

If the health endpoint reports fallback, the Atlas connection is not active. Check the connection URI, database username and password, and Atlas IP access list.

Fallback data is held in server memory and does not persist when the server restarts.

The development API port can be changed using DEV_API_PORT in .env. The frontend proxy uses the same value. The production server uses PORT or defaults to 3000.

You can also connect through MongoDB Compass using the same connection URI.

🔐 Admin Access

Set JWT_SECRET to a long, random value so admin sessions remain valid across server restarts.

Open /admin.

On first use, create an administrator account with a name, email, and password of at least 8 characters.

After the first admin account is created, the page allows administrator sign-in.

Use the Team Access form on the dashboard to create separate administrator accounts.

Administrator credentials are stored as password hashes in MongoDB.

The admin dashboard can add, edit, and remove notes and questions. These management endpoints require a server-issued admin token. Student accounts do not receive administrator permissions.

👨‍🎓 Student Accounts

Students can create accounts from the account page.

Registered students can sign in later using their email and password.

The browser remembers the most recently used name and email, but never the password.

If MongoDB is unavailable, accounts are held in server memory and are lost when the server restarts.

🎯 Project Objective

The objective of Student Knowledge Hub is to provide students with a centralized digital learning environment where academic resources, study materials, and questions can be organized and accessed conveniently.

👩‍💻 Developer

Developed by Rimjhim

GitHub: @Rimjhim9739

Project Repository: Student Knowledge Hub

⭐ If you find this project interesting, feel free to explore the repository and share your feedback!
