# Healthcare Management Portal

A full-stack Healthcare Management Portal built with React, Node.js, Express, and MongoDB.

## Features

- 🔐 JWT Authentication with role-based access (Patient, Doctor, Admin)
- 📅 Appointment booking and management
- 🩺 Doctor search, profiles, and scheduling
- 📋 Medical records management
- 🔔 Real-time notifications
- ⭐ Doctor reviews and ratings
- 📊 Admin analytics dashboard

## Tech Stack

**Frontend:** React, Vite, TailwindCSS, Redux Toolkit, Axios

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT

## Project Structure

```
healthcare-management-portal/
├── client/        # React frontend
└── server/        # Node.js backend
```

## Setup

### Backend
```bash
cd server
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```
