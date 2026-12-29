# Multi-Service App: React, Express, MongoDB, Redis and Nginx

![Docker](https://img.shields.io/badge/Docker-29-2496ED?logo=docker&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-cache-FF4438?logo=redis&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-reverse_proxy-009639?logo=nginx&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-1.36-326CE5?logo=kubernetes&logoColor=white)
![GitLab CI](https://img.shields.io/badge/GitLab_CI-build_scan_push-FC6D26?logo=gitlab&logoColor=white)
![Harbor](https://img.shields.io/badge/Harbor-registry-60B932?logo=harbor&logoColor=white)
![Trivy](https://img.shields.io/badge/Trivy-0.77-1904DA?logo=trivy&logoColor=white)

A small item list served by five containers. The same images run with Docker Compose and on Kubernetes.

Project idea: [roadmap.sh, Multi-Service Docker Application](https://roadmap.sh/projects/multiservice-docker).

![Web page listing three items served from the cache](images/web-ui.png)

## Architecture

```mermaid
flowchart LR
    B["Browser"] --> P["proxy (Nginx)"]
    P --> W["web (React build on Nginx)"]
    P -->|"/api/"| A["api (Express)"]
    A --> M[("MongoDB")]
    A --> R[("Redis")]
```

## What it covers

| Requirement | Where |
|---|---|
| Custom base images | `base/node`, `base/nginx`, built first through `additional_contexts` |
| Multi-stage builds | `web/Dockerfile`, `api/Dockerfile` |
| Networks | `frontend`, and `backend` with `internal: true` |
| Persistent data | volumes `mongo-data`, `redis-data` |
| Secrets | files mounted at `/run/secrets/`, never committed |
| Health checks | every service |
| Log rotation | `json-file`, 10 MB, 3 files |
| No root processes | `api`, `web`, `proxy`, `mongo` and `redis` run as unprivileged users |

## Run with Docker Compose

Create the two secret files first (PowerShell):

```powershell
New-Item -ItemType Directory -Force secrets
foreach ($n in "mongo_password", "redis_password") { [IO.File]::WriteAllText("$PWD\secrets\$n.txt", [guid]::NewGuid().ToString("N")) }
```

Or in a Linux shell:

```bash
mkdir -p secrets
for n in mongo_password redis_password; do openssl rand -hex 24 > "secrets/$n.txt"; done
```

Then:

```bash
docker compose up -d --build --wait
```

Open http://localhost:8088. `docker compose down` keeps the data, `down -v` deletes it.

![Five healthy services, users, and web unable to resolve mongo](images/compose.png)

## Run on Kubernetes

Tested on the Kubernetes built into Docker Desktop, first with the images built by Compose, then with the images the pipeline pushed to Harbor (`kubectl set image`).

```bash
kubectl create namespace msa
kubectl create secret generic msa-secrets -n msa --from-file=mongo_password=secrets/mongo_password.txt --from-file=redis_password=secrets/redis_password.txt
kubectl apply -f k8s.yaml
```

Open http://localhost:8089. Deleting the MongoDB pod keeps the data on its volume claim.

![Seven running pods and the services](images/kubernetes.png)

## Pipeline

`.gitlab-ci.yml` builds the three images, scans them with Trivy (fails on `HIGH` or `CRITICAL`) and pushes them to a private Harbor registry. It runs on a self-hosted runner tagged `lab` and needs three CI/CD variables: `HARBOR_REGISTRY`, `HARBOR_USER`, `HARBOR_PASSWORD`.

![GitLab pipeline with the build, scan and push jobs passed](images/pipeline.png)

<!-- SCREENSHOT 2: Harbor project with msa-api, msa-web, msa-proxy -->

## Vulnerability notes

- `node:24-alpine` ships `npm`, whose bundled packages showed 19 `HIGH` findings. The `api` image removes `npm` after install.
- `nginx:alpine` carried 13 `HIGH` findings with fixes available.
- The first pipeline run stopped at the scan: `busybox` in `node:24-alpine` had a `HIGH` CVE with a published fix.
- Both base images now run `apk upgrade`, and the pipeline rebuilds them without cache.
- The next run passed: no `HIGH` or `CRITICAL` findings in the three images, which were then pushed to Harbor.

## Repository activity

![Repobeats analytics](https://repobeats.axiom.co/api/embed/5cccf94e07845a40845dfe540ade7160aa073187.svg "Repobeats analytics image")
