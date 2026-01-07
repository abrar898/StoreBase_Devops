#!/bin/bash

# Health Check Script for StoreBase
# This script checks the health of all services

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🏥 StoreBase Health Check"
echo "=========================="
echo ""

# Function to check service health
check_service() {
    local service_name=$1
    local url=$2
    local expected_status=${3:-200}
    
    echo -n "Checking $service_name... "
    
    status_code=$(curl -s -o /dev/null -w "%{http_code}" $url 2>/dev/null || echo "000")
    
    if [ "$status_code" = "$expected_status" ]; then
        echo -e "${GREEN}✓ Healthy${NC} (HTTP $status_code)"
        return 0
    else
        echo -e "${RED}✗ Unhealthy${NC} (HTTP $status_code)"
        return 1
    fi
}

# Check if services are running
echo "📋 Service Status:"
echo ""

# Backend
check_service "Backend API" "http://localhost:5000/api/health" 200

# Frontend
check_service "Frontend" "http://localhost:3000" 200

# MongoDB
echo -n "Checking MongoDB... "
if docker exec storebase-mongodb mongosh --quiet --eval "db.adminCommand('ping').ok" 2>/dev/null | grep -q "1"; then
    echo -e "${GREEN}✓ Healthy${NC}"
else
    echo -e "${RED}✗ Unhealthy${NC}"
fi

# Determine which docker compose command to use
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE_CMD="docker-compose"
elif docker compose version &> /dev/null; then
    DOCKER_COMPOSE_CMD="docker compose"
else
    DOCKER_COMPOSE_CMD="docker-compose" # Fallback
fi

echo ""
echo "📊 Container Status:"
echo ""
$DOCKER_COMPOSE_CMD ps

echo ""
echo "💾 Disk Usage:"
echo ""
docker system df

echo ""
echo "Health check completed!"
