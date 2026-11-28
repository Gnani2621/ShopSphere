# ShopSphere - MERN E-Commerce Demo

A full-stack e-commerce starter project intended for later manual DevOps integration (Docker, Terraform, AWS, Kubernetes/EKS, Jenkins, Argo CD, Prometheus, Grafana).

## Features
- React + Vite storefront, search, category filtering
- MongoDB product catalog
- JWT register/login
- Persistent browser cart
- Checkout with shipping details; order snapshots and stock decrement
- User order history
- Admin product creation and order-status updates
- Health endpoint: `/api/health`

## Prerequisites
- Node.js 20+ and npm
- MongoDB Community locally, or MongoDB Atlas

## 1. Run backend
```bash
cd backend
npm install
cp .env.example .env
# Edit MONGO_URI and JWT_SECRET in .env as needed
npm run seed
npm run dev
```
API runs on http://localhost:5000. Seeded admin: `admin@shopsphere.local` / `Admin123!` (change this before any public deployment).

## 2. Run frontend
In a separate terminal:
```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL if the API is not at localhost:5000/api
npm run dev
```
Open http://localhost:5173.

## 3. Try the app
- Browse products and search/filter.
- Register a customer account, add products to cart, and checkout.
- View order history.
- Sign out and sign in as seeded admin to use `/admin`.
- Admin: add products and update order status.

## API endpoints
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/products` | Public | Catalog; search/category query params |
| GET | `/api/products/:id` | Public | Product detail |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/orders` | User | Place order |
| GET | `/api/orders/mine` | User | Customer order history |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update status |

## Manual DevOps integration sequence
1. Run and test locally; keep frontend/backend separate.
2. Write backend and frontend Dockerfiles and test each image.
3. Create a Docker Compose file for local multi-container testing (API + frontend + MongoDB).
4. Create AWS networking and compute infrastructure with Terraform (VPC, subnets, security groups, EKS, IAM, ECR; consider managed database separately).
5. Build/push images to ECR from Jenkins; use quality/security scanning stages as appropriate.
6. Deploy manifests/Helm charts to EKS and configure Argo CD to reconcile the deployment repo.
7. Install Prometheus/Grafana (commonly via Helm) and configure metrics, dashboards, alerts.

## Important limitations
This is a learning/demo starter, not a production commerce system. It does not implement payment processing, email, inventory transaction locking, password reset, refresh tokens, rate limiting, comprehensive validation, audit logging, or production-grade security. The demo admin credential is seeded and must be changed. Do not deploy publicly without hardening and security review.
