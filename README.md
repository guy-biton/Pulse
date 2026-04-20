# Pulse — Cloud Infrastructure Monitor

A full-stack application for monitoring cloud infrastructure resources. Visualize CPU, RAM, and cost metrics for 50 virtual servers with real-time charts and an intelligent cost-optimization engine.

![Stack](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![Stack](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql)
![Stack](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)
![Stack](https://img.shields.io/badge/Terraform-IaC-7B42BC?style=flat-square&logo=terraform)

## Features

- **Dashboard** — Fleet-wide CPU, RAM, and cost charts with configurable time ranges
- **Server List** — Searchable, filterable table of all 50 cloud instances with live metrics
- **Cost Optimizer** — Algorithm that classifies servers as IDLE / UNDERUTILIZED / OVERSIZED and projects monthly savings
- **Auto-Seeding** — Generates 72 hours of realistic timeseries data on first startup
- **Docker & Terraform** — Full containerized deployment with infrastructure-as-code

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0 (or Docker)

### Local Development

```bash
# 1. Start MySQL and create database
mysql -u root -p < database/init.sql

# 2. Start the backend
cd server
cp .env.example .env    # edit credentials if needed
npm install
npm run dev             # → http://localhost:5000

# 3. Start the frontend
cd client
npm install
npm run dev             # → http://localhost:5173
```

### Docker Compose

```bash
docker-compose up --build
# Frontend → http://localhost:80
# API      → http://localhost:5000/api
```

### Terraform

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/servers` | List all servers |
| `GET` | `/api/servers/:id` | Server detail |
| `GET` | `/api/metrics/:serverId?hours=24` | Server timeseries |
| `GET` | `/api/metrics/fleet/summary?hours=24` | Fleet aggregates |
| `GET` | `/api/metrics/fleet/servers` | All servers with latest metrics |
| `GET` | `/api/optimizer/recommendations` | Cost optimization suggestions |
| `POST` | `/api/optimizer/apply/:serverId` | Apply recommendation |
| `POST` | `/api/seed` | Re-seed mock data |

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   React +   │────▶│  Express    │────▶│   MySQL 8   │
│   Recharts  │     │  REST API   │     │  Timeseries │
│   (Vite)    │◀────│  (Node.js)  │◀────│   Storage   │
└─────────────┘     └─────────────┘     └─────────────┘
       :80               :5000               :3306
```

## Cost Optimizer Algorithm

For each server over the last 24 hours:
1. **IDLE** (avg CPU < 5%) → Recommend **TERMINATE**
2. **UNDERUTILIZED** (avg CPU < 20%) → Recommend **DOWNSCALE**
3. **OVERSIZED** (avg CPU < 40% AND avg RAM < 30%) → Recommend **RESIZE**
4. **OPTIMAL** → No action needed

Results are sorted by projected monthly savings (highest first).
