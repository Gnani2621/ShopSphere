# ShopSphere — End-to-End DevOps Project on AWS EKS

**A MERN-based e-commerce application containerized with Docker and deployed to Amazon EKS through Jenkins CI/CD, with code-quality analysis and container vulnerability scanning.**

ShopSphere demonstrates an end-to-end application delivery workflow: source code is maintained in GitHub, Jenkins automates build and validation stages, Docker images are published to Docker Hub, and Kubernetes runs the frontend and backend workloads on AWS EKS.

---

## Technology Stack

| Technology | Role in this project |
|---|---|
| **MongoDB Atlas** | Cloud-hosted NoSQL database for ShopSphere application data, including products, orders and users. |
| **Express.js** | Node.js web framework used to implement backend APIs. |
| **React.js** | Component-based frontend used to build the ShopSphere shopping interface. |
| **Node.js** | JavaScript runtime for the backend application. |
| **Vite** | Frontend development and production build tooling. |
| **Docker** | Packages the frontend and backend into container images. |
| **Nginx** | Serves the production frontend build and reverse-proxies `/api/` requests to the backend Kubernetes Service. |
| **Jenkins** | Automates source checkout, analysis, image build, scanning, publishing and deployment workflows. |
| **SonarQube** | Performs static code analysis and evaluates the configured Quality Gate. |
| **Trivy** | Scans container images for operating-system and dependency vulnerabilities. |
| **Docker Hub** | Hosts versioned ShopSphere frontend and backend images. |
| **Amazon EKS** | Managed Kubernetes platform hosting the application workloads. |
| **Kubernetes** | Manages deployments, replicas, Services, health checks and application networking. |
| **Kubernetes RBAC** | Controls permissions granted to the Jenkins ServiceAccount. |
| **Git & GitHub** | Provides source control and repository hosting. |

---

## Application Overview

ShopSphere is an e-commerce web application with a React frontend and a Node.js/Express backend. The application stores its data in MongoDB Atlas.

The application interface includes product browsing, category navigation, product search, cart navigation, orders and login entry points.

### Application Preview

![ShopSphere homepage](docs/images/application-homepage.png)

---

## Architecture

```mermaid
flowchart TB
    U[User Browser] -->|HTTP| LB[AWS LoadBalancer]
    LB --> FS[Kubernetes Frontend Service]
    FS --> FP1[Frontend Pod 1]
    FS --> FP2[Frontend Pod 2]

    FP1 --> NG[Nginx]
    FP2 --> NG
    NG -->|Serves React production build| UI[ShopSphere UI]
    NG -->|/api/* reverse proxy| BS[Kubernetes Backend Service]

    BS --> BP1[Backend Pod 1]
    BS --> BP2[Backend Pod 2]
    BP1 --> API[Node.js / Express API]
    BP2 --> API
    API --> DB[(MongoDB Atlas)]
```

### CI Pipeline

```mermaid
flowchart LR
    A[GitHub source] --> B[Jenkins]
    B --> C[Workspace cleanup]
    C --> D[Checkout]
    D --> E[Code analysis]
    E --> F[Quality Gate]
    F --> G[Docker image build]
    G --> H[Trivy scan]
    H --> I[Push images to Docker Hub]
```

### CD Pipeline

```mermaid
flowchart LR
    A[Published Docker images] --> B[Jenkins CD job]
    B --> C[Code stage]
    C --> D[Deploy stage]
    D --> E[AWS EKS]
    E --> F[Kubernetes Deployments]
    F --> G[ShopSphere application]
```

The CI and CD workflows are represented separately because they are configured as separate Jenkins jobs in this project.

---

## CI/CD Implementation

### Jenkins CI Pipeline

The ShopSphere CI pipeline is configured directly in the Jenkins job using the **Pipeline Script** option. The pipeline script is maintained in the Jenkins job configuration rather than as a `Jenkinsfile` in the GitHub repository.

The observed CI pipeline stages are:

| Stage | Purpose |
|---|---|
| **CleanWS** | Cleans the Jenkins workspace before the run. |
| **Code** | Checks out the application source code from GitHub. |
| **CQA** | Runs code-quality analysis using SonarQube. |
| **Quality Gates** | Checks the SonarQube Quality Gate result. |
| **Build** | Builds the frontend and backend Docker images. |
| **Scan** | Scans the container images using Trivy. |
| **Registry** | Pushes versioned images to Docker Hub. |
| **Declarative: Post Actions** | Executes configured post-build actions. |

![Jenkins CI pipeline stage view](docs/images/jenkins-stage-view.png)

![Jenkins CI successful build](docs/images/jenkins-build-41.png)

### Jenkins Build Triggers

The Jenkins job configuration shows these triggers enabled:

- **GitHub hook trigger for GITScm polling** — allows a GitHub webhook event to trigger SCM polling/build activity.
- **Poll SCM** — periodically checks the configured source repository for changes, according to the schedule configured in Jenkins.

The GitHub webhook must also be configured on the GitHub repository and point to the Jenkins webhook endpoint for webhook-triggered builds to work.

![Jenkins build triggers](docs/images/triggers.png)

### Jenkins CD Pipeline

A separate Jenkins job named **ShopSphere-CD** is used for the deployment workflow. Its observed Stage View contains:

- **Code**
- **Deploy**

![Jenkins CD pipeline stage view](docs/images/CD.png)

The deployment workflow applies the Kubernetes application configuration to the EKS cluster. The Kubernetes manifests and Jenkins deployment permissions should be kept aligned with the resources the job is expected to manage.

---

## Code Quality and Container Security

### SonarQube

SonarQube is integrated into the CI pipeline for static code analysis. The project screenshot shows the Quality Gate as **Passed** for the displayed analysis.

![ShopSphere SonarQube Quality Gate](docs/images/sonarqube-quality-gate.png)

### Trivy

Trivy is used to scan the frontend and backend container images. The captured scan output reported vulnerabilities in the scanned image versions. These results are recorded as scan findings, not as proof that the images are vulnerability-free.

Review the Trivy report for severity, affected package, installed version and fixed version. Update vulnerable base images and dependencies where fixes are available, rebuild the images and scan the new tags before deployment.

![Trivy frontend image scan](docs/images/trivy-frontend-scan.png)

![Trivy backend image scan](docs/images/trivy-backend-scan.png)

---

## Docker Images

The frontend and backend are built as separate Docker images and published to the Docker Hub repository:

**`gnani2621/shopsphere`**

The captured repository view shows versioned tags, including:

- `frontend-41`
- `backend-41`

Use the tag actually referenced by the Kubernetes Deployment when identifying the version currently running in the cluster. The latest tag in Docker Hub and the tag deployed to EKS are not necessarily the same.

![ShopSphere Docker Hub repository](docs/images/docker-hub-tags.png)

---

## AWS EKS and Kubernetes Deployment

The application is deployed to an Amazon EKS cluster with the following observed configuration:

| Component | Configuration |
|---|---|
| EKS cluster | `EKS-1` |
| AWS Region | `ap-south-1` |
| Kubernetes version shown | `1.37` |
| Frontend Deployment | 2 replicas |
| Backend Deployment | 2 replicas |
| Frontend Service | `LoadBalancer` |
| Backend Service | `ClusterIP` |
| Frontend container serving port | `80` |
| Backend application port | `5000` |

### Kubernetes Workloads

The frontend Deployment runs two replicas of the production frontend container. The backend Deployment runs two replicas of the API container.

The frontend is exposed through a Kubernetes `LoadBalancer` Service. The backend uses a `ClusterIP` Service and is reached internally by the frontend Nginx reverse proxy.

![AWS EKS cluster overview](docs/images/aws-eks-cluster.png)

![Kubernetes pods and deployments](docs/images/kubernetes-pods-deployments.png)

### Kubernetes Services

- **Frontend LoadBalancer Service:** exposes the frontend externally through the AWS load balancer.
- **Backend ClusterIP Service:** provides internal cluster networking for backend API requests.

![Frontend Kubernetes LoadBalancer Service](docs/images/kubernetes-frontend-service.png)

### Health Checks and RBAC

Kubernetes health probes are used to check application container health and readiness. The Jenkins ServiceAccount is configured with Kubernetes RBAC resources so the pipeline can perform its deployment operations.

Grant only the namespace-scoped permissions required by the pipeline. Avoid granting broad permissions to Secrets, Roles or RoleBindings unless the deployment workflow genuinely requires them.

---

## Database Architecture — MongoDB Atlas

ShopSphere uses MongoDB Atlas as its cloud database.

The captured Atlas Data Explorer view shows the `shopsphere` database with these collections:

| Collection | Purpose |
|---|---|
| `products` | Stores the product catalogue displayed by the application. |
| `orders` | Stores order-related application data. |
| `users` | Stores user-related application data. |

The `products` collection view shows **38 documents** at the time of the screenshot.

### Product Document Structure

The product documents shown in Atlas contain these fields:

| Field | Description |
|---|---|
| `_id` | MongoDB document identifier. |
| `name` | Product name. |
| `description` | Product description. |
| `category` | Product category. |
| `price` | Product price. |
| `image` | Product image URL. |
| `stock` | Available stock quantity. |
| `featured` | Indicates whether the product is featured. |
| `createdAt` | Document creation timestamp. |
| `updatedAt` | Last update timestamp. |

![MongoDB Atlas products collection](docs/images/mongoDB.png)

### Database Connection

The backend connects to MongoDB Atlas using a connection string supplied through environment configuration. Keep the connection string outside source control and provide it to the backend at runtime.

### Seed Data

The project includes a backend seed process for populating the database with initial product data. Run the seed script only after configuring the MongoDB Atlas connection string and confirming that the target database is correct.

Use the seed command defined in `backend/package.json`; do not commit database credentials or production data to the repository.

---

## Local Development Setup

### Prerequisites

Install the following tools before running the application locally:

- Node.js and npm
- Git
- MongoDB Atlas account and database
- Docker (optional for local container testing)

### Clone the Repository

```bash
git clone https://github.com/Gnani2621/ShopSphere.git
cd ShopSphere
```

### Configure Environment Variables

Create the environment files expected by the backend and frontend. Add the MongoDB Atlas connection string and application secrets to the backend environment configuration. Configure the frontend API URL according to the local development setup.

Do not commit `.env` files. Use example files containing placeholder values if documenting the required variables in the repository.

### Install Dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Run the Applications

Open separate terminals and use the development scripts defined in each `package.json`.

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

The frontend uses the backend API for product data. The production deployment uses Nginx to reverse-proxy `/api/` requests to the Kubernetes backend Service.

### Seed the Database

After configuring the backend environment, run the seed script using the command declared in `backend/package.json`. Confirm the target Atlas database before running it, because a seed script may create, replace or reset sample records depending on its implementation.

---

## Deployment Verification

Use the following commands to inspect the application after deployment:

```bash
kubectl get deployments
kubectl get pods -o wide
kubectl get services
kubectl rollout status deployment/frontend-deployment
kubectl rollout status deployment/backend-deployment
```

To inspect application logs:

```bash
kubectl logs deployment/frontend-deployment
kubectl logs deployment/backend-deployment
```

To inspect the frontend Service and its endpoints:

```bash
kubectl describe service frontend-service
```

---

## Rollback

Kubernetes Deployment rollout history can be used to inspect previous revisions:

```bash
kubectl rollout history deployment/frontend-deployment
kubectl rollout history deployment/backend-deployment
```

If a deployment needs to be rolled back, first identify the correct Deployment and revision, then use:

```bash
kubectl rollout undo deployment/frontend-deployment
kubectl rollout undo deployment/backend-deployment
```

Verify the rollout after rollback:

```bash
kubectl rollout status deployment/frontend-deployment
kubectl rollout status deployment/backend-deployment
kubectl get pods
```

---

## Repository Structure

```text
ShopSphere/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── ...
├── frontend/
│   ├── src/
│   └── ...
├── k8s/
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   ├── frontend-service.yaml
│   └── ...
├── docs/
│   └── images/
└── README.md
```

---

## Security Considerations

- Never commit `.env` files, database connection strings, JWT secrets, Docker credentials or Kubernetes Secret values.
- Kubernetes Secret values are base64-encoded; base64 is not encryption.
- Use Jenkins credentials for registry and deployment credentials rather than hardcoding them in pipeline scripts.
- Apply least-privilege Kubernetes RBAC permissions to the Jenkins ServiceAccount.
- Review Trivy findings and rebuild images after applying available security updates.
- Use HTTPS for public application access when configuring a production-facing endpoint.

---

## Troubleshooting Notes

| Symptom | Checks |
|---|---|
| Frontend does not load | Check frontend Pods, Service endpoints, LoadBalancer status and Nginx logs. |
| Product data does not appear | Check `/api/products`, backend Pod logs, backend Service endpoints and MongoDB connectivity. |
| Image does not display | Verify the image URL stored in the product document and check whether the remote image URL returns a successful HTTP response. |
| Deployment does not update | Verify the image tag in the Deployment, image pull status and rollout status. |
| Jenkins deployment fails | Check Jenkins console output, ServiceAccount permissions and the Kubernetes resources the pipeline applies. |
| SonarQube Quality Gate fails | Review the analysis result and Quality Gate conditions. |
| Trivy reports vulnerabilities | Review affected packages and fixed versions, update dependencies or base images, rebuild and rescan. |

---

## Future Enhancements

- Configure HTTPS with a managed certificate and an appropriate ingress or load-balancing setup.
- Improve container security by updating vulnerable base images and dependencies.
- Refine Jenkins ServiceAccount permissions using least privilege.
- Add centralized application and cluster monitoring.
- Improve deployment automation with progressive delivery and deployment verification.

---

## Project Links

- **GitHub Repository:** https://github.com/Gnani2621/ShopSphere
- **Docker Hub:** https://hub.docker.com/r/gnani2621/shopsphere

---

**ShopSphere** — An end-to-end DevOps implementation demonstrating containerization, CI/CD automation, code-quality analysis, image vulnerability scanning and Kubernetes deployment on AWS EKS.
