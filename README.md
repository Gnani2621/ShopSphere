# ShopSphere – MERN E-Commerce on AWS EKS

![ShopSphere project overview](docs/images/project-overview-infographic.png)

A full-stack e-commerce application built with the MERN stack, containerized with Docker, and deployed to Amazon EKS. Jenkins automates the build, code-quality, image-scan, registry, and Kubernetes deployment workflow.

**Repository:** [Gnani2621/ShopSphere](https://github.com/Gnani2621/ShopSphere)  
**Container registry:** [Docker Hub – gnani2621/shopsphere](https://hub.docker.com/r/gnani2621/shopsphere)  
**AWS Region:** `ap-south-1`  
**EKS cluster:** `EKS-1`

> Documentation note: This README is based on the screenshots, Dockerfiles, Nginx configuration, and Kubernetes manifests supplied for this project. The manifests supplied currently reference image tags `frontend-40` and `backend-40`; the Docker Hub and Jenkins screenshots show later Build #41 tags. Update the manifests/repository if the deployed version changes.

## Application Preview

![ShopSphere live homepage](docs/images/application-homepage.png)

The application screenshot shows the ShopSphere storefront and navigation. The API-backed product catalogue is served by the backend service.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Web server / reverse proxy | Nginx |
| Containerization | Docker, multi-stage frontend image |
| CI/CD | Jenkins Pipeline |
| Code quality | SonarQube |
| Image vulnerability scanning | Trivy |
| Image registry | Docker Hub |
| Orchestration | Kubernetes on Amazon EKS |
| Cloud | AWS |
| Source control | Git, GitHub |

## Architecture

![ShopSphere system architecture](docs/images/architecture.png)

### Request flow

1. A user opens the frontend through the AWS LoadBalancer created by the `frontend-service` Kubernetes Service.
2. The frontend Nginx container serves the production React build on port `80`.
3. Requests under `/api/` are reverse-proxied by Nginx to `http://backend-service:5000/api/` using Kubernetes service discovery.
4. The Node.js/Express backend reads and writes application data in MongoDB Atlas.

The backend is exposed internally as a `ClusterIP` service; the frontend is exposed externally as a `LoadBalancer` service.

## CI/CD Pipeline

![ShopSphere Jenkins CI/CD pipeline](docs/images/cicd-pipeline.png)

The Jenkins Stage View screenshot shows these stages:

- `CleanWS`
- `Code`
- `CQA`
- `Quality Gates`
- `Build`
- `Scan`
- `Registry`
- `Declarative: Post Actions`

The supplied Jenkins screenshot shows successful Build **#41**. The build details show the GitHub repository and a commit that updates the backend and frontend image versions. The Docker Hub screenshot shows versioned tags including `frontend-41` and `backend-41`.

### Pipeline evidence

![Jenkins stage view](docs/images/jenkins-stage-view.png)

![Jenkins Build 41 details](docs/images/jenkins-build-41.png)

![Jenkinsfile overview](docs/images/jenkinsfile-overview.png)

## Docker Images

Docker Hub repository: [`gnani2621/shopsphere`](https://hub.docker.com/r/gnani2621/shopsphere)

The registry screenshot shows versioned frontend and backend image tags, including:

- `frontend-41`
- `backend-41`
- `frontend-40`
- `backend-40`

![Docker Hub image tags](docs/images/docker-hub-tags.png)

### Frontend image

The supplied frontend Dockerfile uses a multi-stage build:

1. `node:24-alpine` installs dependencies and runs the Vite production build.
2. `nginx:1.27-alpine` serves the generated `dist` directory.
3. The Nginx configuration is copied into `/etc/nginx/conf.d/default.conf`.
4. The container exposes port `80`.

### Backend image

The supplied backend Dockerfile uses `node:24-alpine`, installs dependencies with `npm ci --prefer-online`, copies the backend source, exposes port `5000`, and starts with `npm run dev`.

**Production hardening recommendation:** use a dedicated production start script (for example, `npm start`) if the backend defines one, rather than a development server command. Confirm the script in `backend/package.json` before changing the Dockerfile.

## Kubernetes / Amazon EKS Deployment

The supplied AWS console screenshot shows:

| Setting | Value |
|---|---|
| Cluster | `EKS-1` |
| Region | `ap-south-1` (Asia Pacific – Mumbai) |
| Kubernetes version shown | `1.37` |
| Cluster status shown | `Active` |

![Amazon EKS cluster overview](docs/images/aws-eks-cluster.png)

### Workload configuration

| Workload | Replicas | Container port | Image in supplied manifest |
|---|---:|---:|---|
| Frontend Deployment | 2 | 80 | `gnani2621/shopsphere:frontend-40` |
| Backend Deployment | 2 | 5000 | `gnani2621/shopsphere:backend-40` |

The frontend Deployment defines HTTP readiness and liveness probes against `/` on the named `http` port.

### Kubernetes Services

| Service | Type | Port | Purpose |
|---|---|---:|---|
| `frontend-service` | `LoadBalancer` | 80 → frontend container port 80 | External storefront access |
| `backend-service` | `ClusterIP` | 5000 → backend container port 5000 | Internal API access from frontend Nginx |

![Kubernetes pods and deployments](docs/images/kubernetes-pods-deployments.png)

![Frontend LoadBalancer service details](docs/images/kubernetes-frontend-service.png)

### Connect kubectl to EKS

```bash
aws eks update-kubeconfig --region ap-south-1 --name EKS-1
kubectl get nodes
```

### Apply application manifests

Apply the workload and Service manifests individually. Configure Secrets and RBAC separately with an appropriately privileged administrator or secure deployment process.

```bash
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

### Verify deployment

```bash
kubectl get pods -o wide
kubectl get deployments
kubectl get services
kubectl rollout status deployment/backend-deployment
kubectl rollout status deployment/frontend-deployment
```

Retrieve the frontend LoadBalancer hostname:

```bash
kubectl get service frontend-service
```

Open the external hostname shown under `EXTERNAL-IP` in a browser.

## Nginx Configuration

The supplied `nginx.conf` configures Nginx to:

- Listen on port `80`.
- Serve static files from `/usr/share/nginx/html`.
- Proxy `/api/` requests to `backend-service:5000/api/`.
- Fall back to `/index.html` for frontend routes, supporting client-side paths such as `/cart` and `/orders`.

This keeps browser API requests same-origin and avoids hardcoding the backend Pod IP in the frontend.

## Code Quality and Security Scanning

### SonarQube

The supplied SonarQube screenshot shows the ShopSphere Quality Gate as **Passed**. It reports zero new bugs, zero new vulnerabilities, zero new code smells, and 100% security hotspots reviewed in the displayed analysis.

![SonarQube quality gate](docs/images/sonarqube-quality-gate.png)

### Trivy

Trivy scans were run against the versioned frontend and backend container images.

The supplied frontend scan screenshot reports **238** OS-package vulnerabilities: 3 Critical, 77 High, 109 Medium, and 49 Low. The backend scan screenshot reports **28** Alpine OS-package vulnerabilities. These are scan results at the time of the captured run; they are not a claim that every finding is exploitable or that the images remain at the same vulnerability level today.

![Trivy frontend image scan](docs/images/trivy-frontend-scan.png)

![Trivy backend image scan](docs/images/trivy-backend-scan.png)

Suggested remediation workflow:

1. Review the full Trivy report and identify fixed package versions.
2. Update the base image and affected dependencies where compatible.
3. Rebuild and rescan both images.
4. Publish new immutable tags and redeploy.
5. Retain scan reports as build artifacts.

## Jenkins Kubernetes Access (RBAC)

The supplied manifests define:

- A `jenkins` ServiceAccount in the `default` namespace.
- A `jenkins-role` Role in the `default` namespace.
- A RoleBinding named `jenkins-rolebinding` that binds the Role to the ServiceAccount.

The supplied Role grants broad read/write/delete access to several namespaced resources, including Secrets, Deployments, Services, and RoleBindings. This is wider than a least-privilege deployment identity should normally require. Restrict permissions to only the resources and verbs required by the pipeline. Avoid granting Jenkins permission to modify its own RBAC unless there is a specific, reviewed need.

## Repository Structure

```text
ShopSphere/
├── frontend/                 # React + Vite application
├── backend/                  # Node.js + Express API
├── k8s/                      # Kubernetes manifests
├── Jenkinsfile               # Jenkins CI/CD pipeline
├── docs/
│   └── images/               # README screenshots and diagrams
└── README.md
```

Adjust this tree if your repository uses different filenames or folders.

## Security Notes

- **Do not commit Kubernetes Secret manifests containing real credentials.** Base64 encoding in a Kubernetes Secret is not encryption.
- The uploaded `backend-secret.yaml` contained encoded MongoDB and JWT credentials. Treat those credentials as exposed: rotate the MongoDB database user's password and replace the JWT secret, then update the live Kubernetes Secret through a secure process. Do not copy that file into the public repository.
- Do not commit `.env` files, registry credentials, cloud access keys, tokens, or private keys.
- Prefer AWS IAM roles and short-lived credentials where possible.
- Apply least-privilege Kubernetes RBAC.
- Use immutable image tags and scan each release.
- Configure HTTPS before using the application for real users or sensitive data.

## Troubleshooting Commands

```bash
# Workload health
kubectl get pods -o wide
kubectl get deployments
kubectl get services

# Application logs
kubectl logs -l app=frontend --all-containers=true --tail=100
kubectl logs -l app=backend --all-containers=true --tail=100

# Service details and events
kubectl describe service frontend-service
kubectl describe service backend-service
kubectl get events --sort-by=.metadata.creationTimestamp

# Rollout status
kubectl rollout status deployment/frontend-deployment
kubectl rollout status deployment/backend-deployment
```

## Future Improvements

- Replace broad Jenkins RBAC permissions with a least-privilege Role.
- Move secrets to AWS Secrets Manager or another managed secret store.
- Use a production backend start command and non-root container user.
- Remediate Trivy findings and add vulnerability thresholds to the pipeline.
- Add automated unit/integration tests.
- Add HTTPS with an AWS-supported ingress/load-balancing configuration and managed certificates.
- Add Prometheus/Grafana or CloudWatch monitoring if implemented.
- Consider Argo CD for GitOps if adopted by the project.

## Author

**Gnaneswar Vootla**  
DevOps / Cloud Engineering Portfolio Project

GitHub: [Gnani2621](https://github.com/Gnani2621)

---

*ShopSphere demonstrates a full-stack application deployment workflow using Docker, Jenkins, SonarQube, Trivy, Kubernetes, and Amazon EKS.*
