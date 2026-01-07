# DevOps Documentation

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Docker Setup](#docker-setup)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Monitoring](#monitoring)
7. [Security](#security)
8. [Troubleshooting](#troubleshooting)

## 🎯 Overview

StoreBase is a self-hosted cloud storage system built with:
- **Backend**: Node.js + Express + MongoDB
- **Frontend**: Next.js (React)
- **Infrastructure**: Docker, Kubernetes, GitHub Actions

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Load Balancer / Ingress              │
│                    (Nginx / K8s Ingress)                │
└─────────────────────────────────────────────────────────┘
                          │
          ┌───────────────┴───────────────┐
          │                               │
┌─────────▼─────────┐          ┌──────────▼────────┐
│   Frontend (x2)   │          │  Backend API (x2) │
│   Next.js:3000    │          │  Express:5000     │
└───────────────────┘          └───────────────────┘
                                        │
                               ┌────────▼────────┐
                               │  MongoDB (x1)   │
                               │  Port: 27017    │
                               └─────────────────┘
```

## 🐳 Docker Setup

### Quick Start

1. **Clone the repository**
```bash
git clone https://github.com/abrar898/StoreBase.git
cd StoreBase
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start with Docker Compose**
```bash
# Production
./deploy.sh production up

# Development
./deploy.sh dev up
```

### Docker Commands

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Clean everything (including volumes)
docker-compose down -v
```

### Individual Service Commands

```bash
# Backend only
docker-compose up -d backend

# Frontend only
docker-compose up -d frontend

# MongoDB only
docker-compose up -d mongodb
```

## ☸️ Kubernetes Deployment

### Prerequisites

- Kubernetes cluster (v1.24+)
- kubectl configured
- Helm 3 (optional)

### Deploy with kubectl

```bash
# Create namespace
kubectl apply -f k8s/base/namespace.yaml

# Deploy secrets and configs
kubectl apply -f k8s/base/secrets.yaml
kubectl apply -f k8s/base/configmap.yaml

# Deploy MongoDB
kubectl apply -f k8s/base/mongodb.yaml

# Deploy backend and frontend
kubectl apply -f k8s/base/backend.yaml
kubectl apply -f k8s/base/frontend.yaml

# Deploy ingress
kubectl apply -f k8s/base/ingress.yaml

# Deploy autoscaling
kubectl apply -f k8s/base/hpa.yaml
```

### Deploy with Helm

```bash
# Install
helm install storebase ./helm/storebase -n storebase --create-namespace

# Upgrade
helm upgrade storebase ./helm/storebase -n storebase

# Uninstall
helm uninstall storebase -n storebase
```

### Verify Deployment

```bash
# Check pods
kubectl get pods -n storebase

# Check services
kubectl get svc -n storebase

# Check ingress
kubectl get ingress -n storebase

# View logs
kubectl logs -f deployment/backend -n storebase
kubectl logs -f deployment/frontend -n storebase
```

## 🔄 CI/CD Pipeline

### GitHub Actions Workflows

1. **CI/CD Pipeline** (`.github/workflows/ci-cd.yml`)
   - Runs on push to `main` and `develop`
   - Tests backend and frontend
   - Builds Docker images
   - Pushes to GitHub Container Registry
   - Deploys to production

2. **Docker Build** (`.github/workflows/docker-build.yml`)
   - Tests Docker builds on PRs
   - Validates Dockerfiles

### Required Secrets

Configure these in GitHub repository settings:

```
GITHUB_TOKEN (automatic)
DEPLOY_KEY (SSH key for deployment server)
NEXT_PUBLIC_API_URL (Frontend API URL)
```

### Manual Deployment

```bash
# Build and push images
docker build -t ghcr.io/abrar898/storebase/backend:latest ./backend
docker build -t ghcr.io/abrar898/storebase/frontend:latest ./frontend

docker push ghcr.io/abrar898/storebase/backend:latest
docker push ghcr.io/abrar898/storebase/frontend:latest

# Update Kubernetes deployment
kubectl rollout restart deployment/backend -n storebase
kubectl rollout restart deployment/frontend -n storebase
```

## 📊 Monitoring

### Prometheus + Grafana Stack

```bash
# Start monitoring stack
docker-compose -f docker-compose.monitoring.yml up -d

# Access dashboards
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3001 (admin/admin)
```

### Metrics Endpoints

- Backend: `http://localhost:5000/api/health`
- Frontend: `http://localhost:3000/`
- MongoDB: Exported via mongodb-exporter
- System: Exported via node-exporter

### Health Checks

```bash
# Backend health
curl http://localhost:5000/api/health

# Frontend health
curl http://localhost:3000/

# MongoDB health
docker exec storebase-mongodb mongosh --eval "db.adminCommand('ping')"
```

## 🔒 Security

### Best Practices Implemented

1. **Container Security**
   - Non-root users in containers
   - Multi-stage builds
   - Minimal base images (Alpine)
   - No secrets in images

2. **Network Security**
   - Rate limiting (Nginx + Express)
   - CORS configuration
   - Security headers
   - TLS/SSL encryption

3. **Application Security**
   - JWT authentication
   - Password hashing (bcrypt)
   - Input validation
   - SQL injection prevention

4. **Kubernetes Security**
   - RBAC enabled
   - Network policies
   - Pod security policies
   - Secret management

### Security Scanning

```bash
# Scan Docker images with Trivy
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy image ghcr.io/abrar898/storebase/backend:latest

# Scan Kubernetes manifests
trivy config k8s/
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Container won't start

```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Check container status
docker ps -a

# Restart specific service
docker-compose restart backend
```

#### 2. MongoDB connection issues

```bash
# Check MongoDB logs
docker-compose logs mongodb

# Verify MongoDB is running
docker exec storebase-mongodb mongosh --eval "db.adminCommand('ping')"

# Check connection string
echo $MONGODB_URI
```

#### 3. Frontend can't connect to backend

```bash
# Check network
docker network ls
docker network inspect storebase-network

# Verify backend is accessible
curl http://localhost:5000/api/health

# Check CORS configuration
# Ensure FRONTEND_URL is set correctly in backend
```

#### 4. Kubernetes pod crashes

```bash
# Describe pod
kubectl describe pod <pod-name> -n storebase

# Check logs
kubectl logs <pod-name> -n storebase

# Check events
kubectl get events -n storebase --sort-by='.lastTimestamp'
```

### Performance Tuning

1. **MongoDB**
   - Increase connection pool size
   - Add indexes for frequently queried fields
   - Enable compression

2. **Backend**
   - Adjust worker processes
   - Enable caching
   - Optimize database queries

3. **Frontend**
   - Enable Next.js caching
   - Optimize images
   - Use CDN for static assets

### Backup and Restore

```bash
# Backup MongoDB
docker exec storebase-mongodb mongodump --out /backup

# Restore MongoDB
docker exec storebase-mongodb mongorestore /backup

# Backup uploads
docker cp storebase-backend:/app/uploads ./uploads-backup

# Restore uploads
docker cp ./uploads-backup storebase-backend:/app/uploads
```

## 📞 Support

For issues and questions:
- GitHub Issues: https://github.com/abrar898/StoreBase/issues
- Documentation: https://github.com/abrar898/StoreBase/wiki

## 📝 License

This project is licensed under the MIT License.
