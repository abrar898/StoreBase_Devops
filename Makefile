# Makefile for StoreBase DevOps Operations

.PHONY: help build up down restart logs clean test health deploy

# Default target
.DEFAULT_GOAL := help

# Variables
COMPOSE_FILE := docker-compose.yml
COMPOSE_DEV_FILE := docker-compose.dev.yml
COMPOSE_MONITORING_FILE := docker-compose.monitoring.yml

# Detect docker compose command and handle permissions
DOCKER_COMPOSE := $(shell if command -v docker-compose >/dev/null 2>&1; then echo "docker-compose"; else echo "docker compose"; fi)
# Wrapper to try sudo if command fails
COMPOSE_CMD = $(shell if $(DOCKER_COMPOSE) version >/dev/null 2>&1; then echo "$(DOCKER_COMPOSE)"; else echo "sudo $(DOCKER_COMPOSE)"; fi)

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-20s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# Development
dev-up: ## Start development environment
	$(COMPOSE_CMD) -f $(COMPOSE_DEV_FILE) up -d
	@echo "Development environment started!"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend: http://localhost:5000"

dev-down: ## Stop development environment
	$(COMPOSE_CMD) -f $(COMPOSE_DEV_FILE) down

dev-logs: ## View development logs
	$(COMPOSE_CMD) -f $(COMPOSE_DEV_FILE) logs -f

# Production
up: ## Start production environment
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) up -d
	@echo "Production environment started!"

down: ## Stop production environment
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) down

restart: ## Restart production environment
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) restart

logs: ## View production logs
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) logs -f

# Build
build: ## Build Docker images
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) build --no-cache

build-dev: ## Build development Docker images
	$(COMPOSE_CMD) -f $(COMPOSE_DEV_FILE) build --no-cache

# Monitoring
monitoring-up: ## Start monitoring stack
	docker network create storebase-network 2>/dev/null || true
	$(COMPOSE_CMD) -f $(COMPOSE_MONITORING_FILE) up -d
	@echo "Monitoring stack started!"
	@echo "Prometheus: http://localhost:9090"
	@echo "Grafana: http://localhost:3001 (admin/admin)"

monitoring-down: ## Stop monitoring stack
	$(COMPOSE_CMD) -f $(COMPOSE_MONITORING_FILE) down

# Maintenance
clean: ## Clean up containers and volumes
	$(COMPOSE_CMD) -f $(COMPOSE_FILE) down -v
	$(COMPOSE_CMD) -f $(COMPOSE_DEV_FILE) down -v
	$(COMPOSE_CMD) -f $(COMPOSE_MONITORING_FILE) down -v
	@echo "Cleanup completed!"

prune: ## Remove all unused Docker resources
	docker system prune -af --volumes
	@echo "Docker system pruned!"

# Health & Testing
health: ## Run health checks
	./health-check.sh

test: ## Run tests
	@echo "Running backend tests..."
	cd backend && npm test || echo "No tests configured"
	@echo "Running frontend tests..."
	cd frontend && npm test || echo "No tests configured"

# Database
db-backup: ## Backup MongoDB database
	@mkdir -p backups
	docker exec storebase-mongodb mongodump --out /backup
	docker cp storebase-mongodb:/backup ./backups/mongodb-$(shell date +%Y%m%d-%H%M%S)
	@echo "Database backup completed!"

db-restore: ## Restore MongoDB database (usage: make db-restore BACKUP=backups/mongodb-20240101-120000)
	@if [ -z "$(BACKUP)" ]; then echo "Error: BACKUP variable not set. Usage: make db-restore BACKUP=backups/mongodb-20240101-120000"; exit 1; fi
	docker cp $(BACKUP) storebase-mongodb:/restore
	docker exec storebase-mongodb mongorestore /restore
	@echo "Database restore completed!"

# Kubernetes
k8s-deploy: ## Deploy to Kubernetes
	kubectl apply -f k8s/base/

k8s-delete: ## Delete Kubernetes deployment
	kubectl delete -f k8s/base/

k8s-status: ## Check Kubernetes deployment status
	kubectl get all -n storebase

# Helm
helm-install: ## Install with Helm
	helm install storebase ./helm/storebase -n storebase --create-namespace

helm-upgrade: ## Upgrade Helm release
	helm upgrade storebase ./helm/storebase -n storebase

helm-uninstall: ## Uninstall Helm release
	helm uninstall storebase -n storebase

# CI/CD
lint: ## Run linters
	cd backend && npm run lint || echo "No lint script"
	cd frontend && npm run lint

format: ## Format code
	cd backend && npm run format || echo "No format script"
	cd frontend && npm run format || echo "No format script"

security-scan: ## Run security scan with Trivy
	trivy image ghcr.io/abrar898/storebase/backend:latest
	trivy image ghcr.io/abrar898/storebase/frontend:latest

# Quick commands
all: build up ## Build and start production environment

dev: dev-up ## Start development environment (alias)

stop: down ## Stop production environment (alias)

status: ## Show status of all services
	$(COMPOSE_CMD) ps
	@echo ""
	@echo "Docker containers:"
	docker ps -a | grep storebase
