# Nginx Reverse Proxy Configuration

This directory contains the Nginx configuration used to serve the StoreBase application in a production environment. Nginx acts as a reverse proxy, handling incoming client requests and distributing them to the appropriate backend services (Frontend and Backend API).

## 🚀 Overview

The Nginx setup provides several key DevOps features:
- **Reverse Proxy**: Routes traffic to `storebase-frontend` (port 3000) and `storebase-backend` (port 5000).
- **Load Balancing**: Prepared for scaling (can route to multiple container instances).
- **Security**: Implements SSL/TLS termination, HTTP security headers, and rate limiting.
- **Static Asset Caching**: Optimizes delivery of static files.

## 📂 File Structure

- **`nginx.conf`**: The main configuration file defining server blocks, upstreams, and security policies.
- **`ssl/`**: Directory to store SSL certificates (`server.crt` and `server.key`).

## ⚙️ Configuration Details (`nginx.conf`)

### 1. Upstream Definitions
Defines the backend service groups for load balancing.
```nginx
upstream frontend_upstream {
    server storebase-frontend:3000;
}

upstream backend_upstream {
    server storebase-backend:5000;
}
```

### 2. Security Headers
We inject standard security headers to protect against common web vulnerabilities:
- `X-Frame-Options`: Prevents clickjacking.
- `X-Content-Type-Options`: Prevents MIME type sniffing.
- `X-XSS-Protection`: Enables browser XSS filtering.
- `Referrer-Policy`: Controls referrer information.
- `Content-Security-Policy`: Mitigates XSS and data injection attacks.

### 3. Rate Limiting
Protects the API from abuse by limiting request rates.
```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
```

### 4. SSL/TLS
Configured to listen on port 443 (HTTPS) and redirect HTTP traffic to HTTPS.
**Note**: For local testing with self-signed certificates, you may need to accept the browser warning.

## 🛠️ Usage

This Nginx configuration is automatically used when running the application in production mode via Docker Compose.

```bash
# Start production environment (includes Nginx)
./deploy.sh production up
```

## 🔐 SSL Certificates

For development/testing, you can generate self-signed certificates in the `ssl` directory:

```bash
mkdir -p nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout nginx/ssl/server.key \
    -out nginx/ssl/server.crt
```

For production, replace these with valid certificates from a provider like Let's Encrypt.
