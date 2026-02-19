# 3-Tier Full-Stack Application (Frontend + Backend + MongoDB)

This project is a simple 3-tier web application:

- **Frontend (Presentation tier):** Static HTML/CSS/JS served by Nginx
- **Backend (Application tier):** Node.js + Express API
- **Database (Data tier):** MongoDB

It can run in two ways:

1. **Docker Compose** for local development/testing
2. **Kubernetes (kind)** for container orchestration practice

---

## Project Structure

```text
full-web/
├── docker-compose.yml
├── kind-cluster.yml
├── backend/
│   ├── backend-deployment.yml
│   ├── backend-service.yml
│   ├── dockerfile
│   ├── mongodb-deployment.yml
│   ├── mongodb-pvc.yml
│   ├── mongodb-service.yml
│   ├── package.json
│   └── server.js
└── frontend/
    ├── dockerfile
    ├── frontend-deployment.yml
    ├── frontend-service.yml
    ├── index.html
    ├── script.js
    └── style.css
```

---

## Architecture

### Docker Compose runtime

- **frontend** container exposes port **80**, mapped to host **3000**
- **backend** container exposes and maps port **5000**
- **mongodb** container exposes and maps port **27017**
- Backend connects to MongoDB at `mongodb://mongodb:27017/simpleDB`

### Kubernetes runtime

- **frontend** Deployment + NodePort Service (`30000`)
- **backend** Deployment + ClusterIP Service (`5000`)
- **mongodb** Deployment + ClusterIP Service (`27017`) + PVC (`1Gi`)
- kind cluster maps host port `30000` to cluster node port `30000`

---

## Prerequisites

Install the following:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [kind](https://kind.sigs.k8s.io/docs/user/quick-start/)

Optional but useful:

- Node.js (for local non-container testing)
- Git Bash / WSL terminal on Windows

Verify tools:

```bash
docker --version
docker compose version
kubectl version --client
kind --version
```

---

## Setup Option 1: Run with Docker Compose

From the project root (`full-web`):

### 1) Build and start all services

```bash
docker compose up --build -d
```

### 2) Check status

```bash
docker compose ps
docker compose logs -f
```

### 3) Access application

- Frontend: http://localhost:3000
- Backend health route: http://localhost:5000
- Backend users route: http://localhost:5000/users

### 4) Stop services

```bash
docker compose down
```

To remove volume data too (MongoDB data reset):

```bash
docker compose down -v
```

---

## Setup Option 2: Run with Kubernetes (kind)

The Kubernetes manifests are split between `backend/` and `frontend/`.

### 1) Create kind cluster

From project root:

```bash
kind create cluster --name fullweb --config kind-cluster.yml
```

Check nodes:

```bash
kubectl get nodes
```

### 2) Deploy MongoDB first (DB tier)

```bash
kubectl apply -f backend/mongodb-pvc.yml
kubectl apply -f backend/mongodb-deployment.yml
kubectl apply -f backend/mongodb-service.yml
```

### 3) Deploy backend (API tier)

```bash
kubectl apply -f backend/backend-deployment.yml
kubectl apply -f backend/backend-service.yml
```

### 4) Deploy frontend (UI tier)

```bash
kubectl apply -f frontend/frontend-deployment.yml
kubectl apply -f frontend/frontend-service.yml
```

### 5) Verify resources

```bash
kubectl get pods
kubectl get svc
kubectl get pvc
```

### 6) Access application

Because `frontend-service.yml` uses NodePort `30000` and kind maps that to host `30000`:

- Frontend: http://localhost:30000

### 7) Delete resources / cluster

Delete manifests:

```bash
kubectl delete -f frontend/frontend-service.yml
kubectl delete -f frontend/frontend-deployment.yml
kubectl delete -f backend/backend-service.yml
kubectl delete -f backend/backend-deployment.yml
kubectl delete -f backend/mongodb-service.yml
kubectl delete -f backend/mongodb-deployment.yml
kubectl delete -f backend/mongodb-pvc.yml
```

Or delete full kind cluster:

```bash
kind delete cluster --name fullweb
```

---

## Important Networking Notes

### Docker Compose

Frontend JavaScript calls:

```js
const API = "http://localhost:5000/users";
```

This works with Compose because backend port `5000` is published on the host.

### Kubernetes

In Kubernetes, the browser still runs on your host machine, so `http://localhost:5000` is **not automatically** exposed from the cluster backend service.

Current manifests expose only frontend via NodePort (`30000`).

To test backend directly from host in Kubernetes, either:

1. Port-forward backend service:

```bash
kubectl port-forward service/backend 5000:5000
```

Then frontend requests to `localhost:5000` work while port-forward is active.

2. Or update frontend API URL strategy (recommended for production-style setups), for example using:
   - reverse proxy in Nginx
   - environment-based frontend config
   - Ingress with proper routing

---

## API Endpoints

Backend routes in `server.js`:

- `GET /` -> returns "Backend is running"
- `POST /users` -> create user with JSON body:

```json
{
  "name": "Alice",
  "email": "alice@example.com"
}
```

- `GET /users` -> returns all users

---

## Container Images Used

### Docker Compose

- frontend: built from `frontend/dockerfile`
- backend: built from `backend/dockerfile`
- mongodb: `mongo:latest`

### Kubernetes manifests

- frontend image: `vanshitsharma07/fullstack`
- backend image: `vanshitsharma07/fullstack-backend`
- mongodb image: `mongo:6`

If you make local code changes and want Kubernetes to use your own images, build and push updated images, then update image names/tags in deployment manifests.

---

## Troubleshooting

### Pods not starting

```bash
kubectl get pods
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

### Service not reachable

```bash
kubectl get svc
kubectl get endpoints
```

### MongoDB connection errors in backend

- Verify MongoDB pod is running
- Verify `mongodb` service exists
- Verify backend and mongodb are in same namespace

### Docker Compose issues

```bash
docker compose logs backend
docker compose logs frontend
docker compose logs mongodb
```

---

## Future Improvements (Optional)

- Make backend read DB URI from environment variable in code (`process.env.MONGO_URI`)
- Add Ingress for cleaner Kubernetes routing
- Add readiness/liveness probes in deployments
- Add secrets/configmaps for environment configuration
- Add CI/CD for image build and deploy

---

## Quick Start Summary

### Docker Compose

```bash
docker compose up --build -d
# open http://localhost:3000
```

### Kubernetes (kind)

```bash
kind create cluster --name fullweb --config kind-cluster.yml
kubectl apply -f backend/mongodb-pvc.yml
kubectl apply -f backend/mongodb-deployment.yml
kubectl apply -f backend/mongodb-service.yml
kubectl apply -f backend/backend-deployment.yml
kubectl apply -f backend/backend-service.yml
kubectl apply -f frontend/frontend-deployment.yml
kubectl apply -f frontend/frontend-service.yml
# open http://localhost:30000
```
