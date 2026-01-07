# 🚀 Quick Start Guide - StoreBase DevOps

This guide will help you get StoreBase up and running quickly using Docker.

## Prerequisites

- Docker (20.10+)
- Docker Compose (2.0+)
- Git

## 🏃 Quick Start (5 minutes)

### 1. Clone the Repository

```bash
git clone https://github.com/abrar898/StoreBase.git
cd StoreBase
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your settings (optional for quick start)
nano .env
```

### 3. Start the Application

```bash
# Using the deployment script
./deploy.sh production up

# OR using Docker Compose directly
docker-compose up -d

# OR using Make
make up
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### 5. Check Health

```bash
# Using health check script
./health-check.sh

# OR manually
curl http://localhost:5000/api/health
curl http://localhost:3000
```

## 🛠️ Development Mode

For development with hot-reload:

```bash
# Start development environment
./deploy.sh dev up

# OR
make dev

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

## 📊 Enable Monitoring (Optional)

```bash
# Start Prometheus + Grafana
make monitoring-up

# Access dashboards
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3001 (admin/admin)
```

## 🔧 Common Commands

```bash
# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Stop services
docker-compose down

# Clean everything
make clean

# Run health check
make health
```

## 📝 Default Credentials

### MongoDB
- Username: `admin`
- Password: `admin123` (change in .env)

### Grafana
- Username: `admin`
- Password: `admin` (change on first login)

## 🐛 Troubleshooting

### Services won't start

```bash
# Check logs
docker-compose logs

# Restart
docker-compose restart

# Clean and rebuild
docker-compose down -v
docker-compose up -d --build
```

### Port conflicts

If ports 3000, 5000, or 27017 are already in use:

1. Edit `.env` file
2. Change port numbers:
   ```
   FRONTEND_PORT=3001
   BACKEND_PORT=5001
   MONGO_PORT=27018
   ```
3. Restart: `docker-compose up -d`

### MongoDB connection issues

```bash
# Check MongoDB is running
docker ps | grep mongodb

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

## 📚 Next Steps

1. Read the full [DevOps Documentation](DEVOPS.md)
2. Configure CI/CD with GitHub Actions
3. Deploy to Kubernetes (see [DEVOPS.md](DEVOPS.md))
4. Set up monitoring and alerts
5. Configure SSL/TLS for production

## 🆘 Need Help?

- Check [DEVOPS.md](DEVOPS.md) for detailed documentation
- Review [README.md](README.md) for application details
- Open an issue on GitHub

## 🎯 Production Deployment

For production deployment:

1. Update `.env` with production values
2. Configure SSL certificates in `nginx/ssl/`
3. Update domain names in `nginx/nginx.conf`
4. Use production compose: `docker-compose up -d`
5. Enable monitoring: `make monitoring-up`
6. Set up automated backups

See [DEVOPS.md](DEVOPS.md) for complete production deployment guide.
