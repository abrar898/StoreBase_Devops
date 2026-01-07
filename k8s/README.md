# Kubernetes Deployment Guide

This directory contains Kubernetes manifests for deploying StoreBase.

## Directory Structure

```
k8s/
├── base/                    # Base Kubernetes manifests
│   ├── namespace.yaml       # Namespace configuration
│   ├── configmap.yaml       # Application configuration
│   ├── secrets.yaml         # Secrets (update before deploying!)
│   ├── pvc.yaml            # Persistent Volume Claims
│   ├── mongodb.yaml        # MongoDB StatefulSet
│   ├── backend.yaml        # Backend Deployment + Service
│   ├── frontend.yaml       # Frontend Deployment + Service
│   ├── ingress.yaml        # Ingress with TLS
│   └── hpa.yaml            # Horizontal Pod Autoscaler
└── overlays/               # Environment-specific overlays (optional)
    ├── dev/
    └── prod/
```

## Quick Deploy

```bash
# Deploy everything
kubectl apply -f base/

# Check status
kubectl get all -n storebase

# View logs
kubectl logs -f deployment/backend -n storebase
kubectl logs -f deployment/frontend -n storebase
```

## Step-by-Step Deployment

### 1. Update Secrets

**IMPORTANT**: Update `base/secrets.yaml` with your production values before deploying!

```yaml
# Edit base/secrets.yaml
stringData:
  MONGO_ROOT_USERNAME: "your-username"
  MONGO_ROOT_PASSWORD: "your-secure-password"
  JWT_SECRET: "your-jwt-secret"
```

### 2. Update Configuration

Edit `base/configmap.yaml` and `base/ingress.yaml` with your domain names.

### 3. Deploy in Order

```bash
# 1. Create namespace
kubectl apply -f base/namespace.yaml

# 2. Create secrets and configs
kubectl apply -f base/secrets.yaml
kubectl apply -f base/configmap.yaml

# 3. Create storage
kubectl apply -f base/pvc.yaml

# 4. Deploy MongoDB
kubectl apply -f base/mongodb.yaml

# Wait for MongoDB to be ready
kubectl wait --for=condition=ready pod -l app=mongodb -n storebase --timeout=300s

# 5. Deploy backend
kubectl apply -f base/backend.yaml

# Wait for backend to be ready
kubectl wait --for=condition=ready pod -l app=backend -n storebase --timeout=300s

# 6. Deploy frontend
kubectl apply -f base/frontend.yaml

# 7. Deploy ingress
kubectl apply -f base/ingress.yaml

# 8. Deploy autoscaling
kubectl apply -f base/hpa.yaml
```

## Verify Deployment

```bash
# Check all resources
kubectl get all -n storebase

# Check pods
kubectl get pods -n storebase

# Check services
kubectl get svc -n storebase

# Check ingress
kubectl get ingress -n storebase

# Check HPA
kubectl get hpa -n storebase

# View logs
kubectl logs -f deployment/backend -n storebase
kubectl logs -f deployment/frontend -n storebase
kubectl logs -f statefulset/mongodb -n storebase
```

## Scaling

### Manual Scaling

```bash
# Scale backend
kubectl scale deployment backend --replicas=5 -n storebase

# Scale frontend
kubectl scale deployment frontend --replicas=5 -n storebase
```

### Auto-scaling

Auto-scaling is configured via HPA (Horizontal Pod Autoscaler):
- Min replicas: 2
- Max replicas: 10
- Target CPU: 70%
- Target Memory: 80%

## Updating Deployment

```bash
# Update image
kubectl set image deployment/backend backend=ghcr.io/abrar898/storebase/backend:v2.0 -n storebase

# Rollout status
kubectl rollout status deployment/backend -n storebase

# Rollback if needed
kubectl rollout undo deployment/backend -n storebase
```

## Troubleshooting

### Pod not starting

```bash
# Describe pod
kubectl describe pod <pod-name> -n storebase

# View logs
kubectl logs <pod-name> -n storebase

# Get events
kubectl get events -n storebase --sort-by='.lastTimestamp'
```

### Service not accessible

```bash
# Check service
kubectl describe svc backend-service -n storebase

# Check endpoints
kubectl get endpoints -n storebase

# Port forward for testing
kubectl port-forward svc/backend-service 5000:5000 -n storebase
```

### MongoDB issues

```bash
# Check MongoDB pod
kubectl describe pod mongodb-0 -n storebase

# View MongoDB logs
kubectl logs mongodb-0 -n storebase

# Access MongoDB shell
kubectl exec -it mongodb-0 -n storebase -- mongosh
```

## Cleanup

```bash
# Delete all resources
kubectl delete -f base/

# Or delete namespace (removes everything)
kubectl delete namespace storebase
```

## Production Considerations

1. **Secrets Management**: Use external secret management:
   - Sealed Secrets
   - External Secrets Operator
   - HashiCorp Vault
   - Cloud provider secret managers

2. **Storage**: Configure appropriate StorageClass for your environment

3. **Ingress**: Install and configure Ingress controller (nginx, traefik, etc.)

4. **TLS Certificates**: Use cert-manager for automatic certificate management

5. **Monitoring**: Deploy Prometheus and Grafana for monitoring

6. **Backup**: Set up automated backups for MongoDB

7. **Resource Limits**: Adjust resource requests/limits based on your workload

## Useful Commands

```bash
# Get all resources in namespace
kubectl get all -n storebase

# Watch pod status
kubectl get pods -n storebase -w

# Execute command in pod
kubectl exec -it <pod-name> -n storebase -- /bin/sh

# Copy files from pod
kubectl cp storebase/<pod-name>:/app/uploads ./uploads-backup

# View resource usage
kubectl top pods -n storebase
kubectl top nodes

# Get pod YAML
kubectl get pod <pod-name> -n storebase -o yaml
```

## Need Help?

See the main [DEVOPS.md](../DEVOPS.md) for more detailed information.
