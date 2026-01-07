# StoreBase - Self-Hosted Cloud File Storage System

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?style=for-the-badge&logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-Typed-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <br/>
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker" alt="Docker" />
  <img src="https://img.shields.io/badge/Kubernetes-Supported-326CE5?style=for-the-badge&logo=kubernetes" alt="Kubernetes" />
  <img src="https://img.shields.io/badge/CI/CD-GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions" alt="CI/CD" />
  <img src="https://img.shields.io/badge/Monitoring-Prometheus-E6522C?style=for-the-badge&logo=prometheus" alt="Monitoring" />
</div>

## 🚀 Quick Deploy

**Choose your deployment method:**

- 🐳 **[Docker Compose](QUICKSTART.md)** - Get started in 5 minutes
- ☸️ **[Kubernetes](DEVOPS.md#kubernetes-deployment)** - Production-grade orchestration
- 📦 **[Helm Chart](DEVOPS.md#deploy-with-helm)** - Simplified K8s deployment
- 💻 **[Local Development](#-quick-start-guide)** - Traditional setup

```bash
# Quick start with Docker
./deploy.sh production up
```


## 📖 Overview

**StoreBase** is a powerful, self-hosted cloud storage solution designed to provide secure, private file management with a modern, user-friendly interface. Built with the latest web technologies, it offers a robust alternative to commercial cloud storage services, giving you complete ownership and control over your data.

Whether you need a personal cloud for your files or a shared storage system for your team, StoreBase delivers a premium experience with features like drag-and-drop uploads, file sharing, and automatic media processing.

### Key Features

- 🔐 **Secure Authentication** - Robust JWT-based authentication system with role-based access control (User/Admin).
- 📁 **Advanced File Management** - Seamlessly upload, download, organize, and manage files and folders.
- 🖼️ **Smart Media Processing** - Automatic image compression/optimization and PDF text extraction for searchability.
- 🔗 **Secure File Sharing** - Generate time-limited, secure share links for external access.
- 📊 **Admin Dashboard** - Comprehensive administrative controls to monitor users, storage usage, and system health.
- 🎨 **Premium UI/UX** - A stunning, responsive interface featuring glassmorphism design, dark mode, and smooth animations.
- 📱 **Fully Responsive** - Optimized experience across desktops, tablets, and mobile devices.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4, Custom CSS, Glassmorphism effects
- **Animations**: Framer Motion, GSAP
- **State Management**: Zustand
- **HTTP Client**: Axios
- **UI Components**: Lucide React, React Icons, React Dropzone

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Processing**: Sharp (Image optimization), PDF-Parse (Text extraction)
- **File Upload**: Multer
- **Security**: Helmet, Express Rate Limit, CORS

---

## 📋 Prerequisites

Before you begin, ensure your environment meets the following requirements:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **MongoDB** (Local instance or MongoDB Atlas connection string)
- **Git**

---

## 🚀 Quick Start Guide

Follow these steps to get StoreBase up and running on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/abrar898/StoreBase.git
cd StoreBase
```

### 2. Backend Setup

The backend handles the API, database connections, and file storage.

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Configure Environment Variables
# Create a .env file in the backend directory and add your configuration (see Configuration section below)

# Start the backend server
npm run dev
```

The backend server will start on `http://localhost:5000`.

### 3. Frontend Setup

The frontend provides the user interface.

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be accessible at `http://localhost:3000`.

### 4. Database Setup

Ensure your MongoDB instance is running.
- **Local**: `sudo systemctl start mongod`
- **Docker**: `docker run -d -p 27017:27017 --name mongodb mongo:latest`
- **Atlas**: Ensure your IP is whitelisted in your Atlas cluster settings.

---

## ⚙️ Configuration

### Backend Environment Variables (`backend/.env`)

Create a `.env` file in the `backend` folder with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/storebase

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# Frontend URL (for CORS policy)
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=104857600  # 100MB in bytes
UPLOAD_PATH=./uploads
```

### Frontend Environment Variables (`frontend/.env.local`)

Create a `.env.local` file in the `frontend` folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=StoreBase
```

---

## 📁 Project Structure

```
StoreBase/
├── backend/
│   ├── controllers/       # Logic for handling API requests
│   ├── middleware/        # Auth, upload, and error handling middleware
│   ├── models/            # Database schemas (User, File, Folder)
│   ├── routes/            # API route definitions
│   ├── utils/             # Helper functions (File processing, Tokens)
│   ├── uploads/           # Local storage for uploaded files
│   └── server.js          # Application entry point
│
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   │   ├── auth/      # Authentication pages
│   │   │   ├── dashboard/ # Main user interface
│   │   │   ├── admin/     # Admin management panel
│   │   │   └── share/     # Public file sharing interface
│   │   ├── lib/           # API clients and state stores
│   │   ├── components/    # Reusable UI components
│   │   └── types/         # TypeScript definitions
│   └── public/            # Static assets
│
└── README.md              # Project documentation
```

---

## 🔌 API Documentation

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user and get token
- `GET /api/auth/me` - Get current user profile

### File Operations
- `GET /api/files` - List user files
- `POST /api/files/upload` - Upload a new file
- `GET /api/files/:id/download` - Download a specific file
- `POST /api/files/:id/share` - Generate a public share link

### Folder Operations
- `GET /api/folders` - List user folders
- `POST /api/folders` - Create a new folder
- `GET /api/folders/:id` - List contents of a folder

### Admin
- `GET /api/admin/stats` - System-wide statistics
- `GET /api/admin/users` - User management

---


---

## 🐳 DevOps & Deployment

StoreBase is production-ready with comprehensive DevOps tooling:

### 📚 Documentation
- **[Quick Start Guide](QUICKSTART.md)** - Get running in 5 minutes with Docker
- **[DevOps Guide](DEVOPS.md)** - Complete deployment and operations documentation

### 🛠️ Available Tools
- **Docker & Docker Compose** - Containerized deployment
- **Kubernetes Manifests** - Production orchestration
- **Helm Charts** - Simplified K8s deployment
- **CI/CD Pipeline** - Automated testing and deployment with GitHub Actions
- **Monitoring Stack** - Prometheus + Grafana
- **Nginx Reverse Proxy** - Production-ready load balancing

### 🚀 Quick Commands

```bash
# Start with Docker Compose
make up

# Development mode with hot-reload
make dev

# Enable monitoring
make monitoring-up

# Deploy to Kubernetes
make k8s-deploy

# Run health checks
make health
```

See [DEVOPS.md](DEVOPS.md) for complete documentation.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/abrar898">Abrar Ahmad</a></p>
</div>
