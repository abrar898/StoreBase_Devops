#!/bin/bash

# StoreBase Deployment Script
# This script helps deploy the StoreBase application

set -e

echo "🚀 StoreBase Deployment Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi
print_success "Docker is installed"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi
print_success "Docker Compose is installed"

# Check if .env file exists
if [ ! -f .env ]; then
    print_info "Creating .env file from .env.example..."
    cp .env.example .env
    print_info "Please update the .env file with your configuration"
    exit 0
fi
print_success ".env file exists"

# Parse command line arguments
ENVIRONMENT=${1:-production}
ACTION=${2:-up}

print_info "Environment: $ENVIRONMENT"
print_info "Action: $ACTION"

# Select the appropriate docker-compose file
if [ "$ENVIRONMENT" = "dev" ] || [ "$ENVIRONMENT" = "development" ]; then
    COMPOSE_FILE="docker-compose.dev.yml"
    print_info "Using development configuration"
else
    COMPOSE_FILE="docker-compose.yml"
    print_info "Using production configuration"
fi

# Execute the action
case $ACTION in
    up)
        print_info "Starting services..."
        docker-compose -f $COMPOSE_FILE up -d
        print_success "Services started successfully!"
        echo ""
        print_info "Access the application at:"
        echo "  Frontend: http://localhost:3000"
        echo "  Backend:  http://localhost:5000"
        echo "  MongoDB:  localhost:27017"
        ;;
    down)
        print_info "Stopping services..."
        docker-compose -f $COMPOSE_FILE down
        print_success "Services stopped successfully!"
        ;;
    restart)
        print_info "Restarting services..."
        docker-compose -f $COMPOSE_FILE restart
        print_success "Services restarted successfully!"
        ;;
    logs)
        docker-compose -f $COMPOSE_FILE logs -f
        ;;
    build)
        print_info "Building images..."
        docker-compose -f $COMPOSE_FILE build --no-cache
        print_success "Images built successfully!"
        ;;
    clean)
        print_info "Cleaning up..."
        docker-compose -f $COMPOSE_FILE down -v
        print_success "Cleanup completed!"
        ;;
    *)
        print_error "Unknown action: $ACTION"
        echo "Usage: $0 [environment] [action]"
        echo "  environment: dev|production (default: production)"
        echo "  action: up|down|restart|logs|build|clean (default: up)"
        exit 1
        ;;
esac
