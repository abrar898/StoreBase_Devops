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

# Determine which docker compose command to use
if command -v docker-compose &> /dev/null; then
    DOCKER_COMPOSE_CMD="docker-compose"
elif docker compose version &> /dev/null; then
    DOCKER_COMPOSE_CMD="docker compose"
else
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi
print_success "Docker Compose is installed ($DOCKER_COMPOSE_CMD)"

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

# Function to run docker compose with permission handling
run_compose() {
    local cmd="$DOCKER_COMPOSE_CMD -f $COMPOSE_FILE $@"
    
    # Try running without sudo first
    if $cmd; then
        return 0
    else
        local exit_code=$?
        # Check if it was a permission error (usually 1 or 126/127 depending on context)
        # But we'll just try sudo if the first attempt failed
        print_info "Command failed. Trying with sudo..."
        if sudo $cmd; then
            return 0
        else
            return $exit_code
        fi
    fi
}

# Execute the action
case $ACTION in
    up)
        print_info "Starting services..."
        run_compose up -d
        print_success "Services started successfully!"
        echo ""
        print_info "Access the application at:"
        echo "  Frontend: http://localhost:3000"
        echo "  Backend:  http://localhost:5000"
        echo "  MongoDB:  localhost:27017"
        ;;
    down)
        print_info "Stopping services..."
        run_compose down
        print_success "Services stopped successfully!"
        ;;
    restart)
        print_info "Restarting services..."
        run_compose restart
        print_success "Services restarted successfully!"
        ;;
    logs)
        run_compose logs -f
        ;;
    build)
        print_info "Building images..."
        run_compose build --no-cache
        print_success "Images built successfully!"
        ;;
    clean)
        print_info "Cleaning up..."
        run_compose down -v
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
