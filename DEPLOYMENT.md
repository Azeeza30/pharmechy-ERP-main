# MediCore ERP — Cloud Deployment Guide

This document maps the System Design Document's cloud deployment architecture to specific services across AWS, Azure, and GCP. The application follows a three-tier architecture (Presentation → Application → Data) designed for cloud deployment.

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                    CDN / Edge Layer                        │
│              (Static assets, React SPA)                   │
├──────────────────────────────────────────────────────────┤
│                  API Gateway / Load Balancer               │
│           (Rate limiting, SSL termination, routing)        │
├──────────────────────────────────────────────────────────┤
│                   Application Layer                        │
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│    │  Auth        │  │  Medicine   │  │  Sales      │    │
│    │  Service     │  │  Service   │  │  Service    │    │
│    └─────────────┘  └─────────────┘  └─────────────┘    │
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│    │  Inventory   │  │  Purchase  │  │  Report     │    │
│    │  Service     │  │  Service   │  │  Service    │    │
│    └─────────────┘  └─────────────┘  └─────────────┘    │
├──────────────────────────────────────────────────────────┤
│                     Data Layer                             │
│    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│    │  MySQL DB   │  │  Object     │  │  Cache      │    │
│    │  (Primary)  │  │  Storage    │  │  (Redis)    │    │
│    └─────────────┘  └─────────────┘  └─────────────┘    │
└──────────────────────────────────────────────────────────┘
```

---

## Cloud Service Mapping

### Compute (Application Layer)

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Container Orchestration** | ECS Fargate (serverless containers) | Azure Container Instances / AKS | Cloud Run (serverless) / GKE |
| **PaaS Alternative** | Elastic Beanstalk (Node.js) | Azure App Service (Node.js) | App Engine (Flex) |
| **Auto-Scaling** | ECS Service Auto Scaling | VMSS / AKS HPA | Cloud Run auto-scaling / GKE HPA |
| **Recommended for MediCore** | **ECS Fargate** — zero server management, pay-per-use, ideal for pharmacy workloads with variable traffic | **Azure App Service** — simplest PaaS with built-in CI/CD, good for small pharmacies on Microsoft stack | **Cloud Run** — serverless containers with automatic scaling to zero, most cost-effective for low-traffic pharmacies |

**Configuration Notes:**
- Minimum 2 container instances for high availability
- CPU: 0.5 vCPU per instance (sufficient for pharmacy workloads)
- Memory: 1 GB per instance
- Health check endpoint: `GET /api/health`

---

### Database (Data Layer)

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Managed MySQL** | Amazon RDS for MySQL 8.0 | Azure Database for MySQL Flexible Server | Cloud SQL for MySQL 8.0 |
| **Instance Class** | db.t3.medium (2 vCPU, 4 GB RAM) | Standard_B2s (2 vCPU, 4 GB) | db-custom-2-4096 |
| **Storage** | 50 GB gp3 SSD | 64 GB Premium SSD | 50 GB SSD |
| **High Availability** | Multi-AZ deployment | Zone-redundant HA | Regional HA configuration |
| **Read Replicas** | Up to 5 read replicas | Up to 10 replicas | Up to 7 replicas |

**Configuration Notes:**
- Enable automated backups with 7-day retention
- Enable encryption at rest (AES-256)
- Enable SSL/TLS for connections in transit
- Set `max_connections = 100` (sufficient for pharmacy scale)
- Enable slow query log for performance monitoring

---

### Object Storage (Reports, Receipts, Exports)

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Object Storage** | Amazon S3 | Azure Blob Storage | Google Cloud Storage |
| **Bucket/Container** | `medicore-erp-{env}-assets` | `medicoreerp{env}assets` | `medicore-erp-{env}-assets` |
| **Storage Class** | S3 Standard (frequent) + S3 IA (reports > 30 days) | Hot (frequent) + Cool (reports > 30 days) | Standard + Nearline (reports > 30 days) |
| **Lifecycle Policy** | Move to IA after 30 days, Glacier after 90 days | Cool after 30 days, Archive after 90 days | Nearline after 30 days, Coldline after 90 days |

**Stored Objects:**
- Generated PDF reports and receipts
- CSV export files
- Audit log exports
- Database backup snapshots

---

### Load Balancing & API Gateway

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Load Balancer** | Application Load Balancer (ALB) | Azure Application Gateway | Cloud Load Balancing (HTTP/S) |
| **API Gateway** | Amazon API Gateway (REST) | Azure API Management | Apigee API Gateway / Cloud Endpoints |
| **SSL/TLS** | AWS Certificate Manager (free) | Azure App Service Managed Cert | Google-managed SSL certificates |
| **WAF** | AWS WAF (on ALB) | Azure WAF (on App Gateway) | Cloud Armor |

**API Gateway Configuration:**
- Rate limiting: 100 requests/minute per user
- Request size limit: 10 MB
- CORS: Allow frontend domain only
- JWT validation at gateway level (optional, app-level validation is primary)
- Request/response logging

---

### Authentication & Secrets

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Identity Provider** | Amazon Cognito (optional, JWT is app-managed) | Azure AD B2C (optional) | Firebase Auth / Identity Platform (optional) |
| **Secrets Management** | AWS Secrets Manager | Azure Key Vault | Google Secret Manager |
| **Environment Variables** | ECS Task Definition env vars + Secrets Manager refs | App Service Configuration + Key Vault refs | Cloud Run env vars + Secret Manager refs |

**Secrets to Store:**
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `SESSION_SECRET`
- API keys for any third-party services

---

### Monitoring & Observability

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **Metrics & Dashboards** | Amazon CloudWatch | Azure Monitor + Application Insights | Cloud Monitoring (Ops Suite) |
| **Log Aggregation** | CloudWatch Logs | Azure Log Analytics | Cloud Logging |
| **Alerting** | CloudWatch Alarms + SNS | Azure Monitor Alerts + Action Groups | Cloud Alerting + Pub/Sub |
| **APM/Tracing** | AWS X-Ray | Application Insights | Cloud Trace |
| **Uptime Monitoring** | Route 53 Health Checks | Azure Monitor Availability | Cloud Monitoring Uptime Checks |

**Key Metrics to Monitor:**
- API response time (p50, p95, p99) — target: < 2 seconds
- Error rate (5xx responses) — target: < 0.1%
- Database connection pool utilization — alert at > 80%
- CPU/Memory usage per container — alert at > 70%
- Active sales transactions per minute
- Low stock alert frequency
- Failed login attempts (security)

**Alert Thresholds:**
| Metric | Warning | Critical |
|--------|---------|----------|
| API p95 Latency | > 1.5s | > 3s |
| Error Rate | > 0.5% | > 2% |
| CPU Usage | > 60% | > 85% |
| DB Connections | > 60% | > 85% |
| Disk Usage | > 70% | > 90% |

---

### Backup & Disaster Recovery

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **DB Automated Backups** | RDS automated backups (7-day retention) | Azure DB automated backups (7-day retention) | Cloud SQL automated backups (7-day retention) |
| **DB Point-in-Time Recovery** | RDS PITR (5-minute granularity) | Azure DB PITR (5-minute granularity) | Cloud SQL PITR |
| **DB Manual Snapshots** | RDS Snapshots → S3 cross-region copy | Azure DB export → Blob Storage geo-replication | Cloud SQL export → GCS multi-region |
| **Application Backup** | Container images in ECR | Container images in ACR | Container images in Artifact Registry |
| **Object Storage Backup** | S3 Cross-Region Replication | Blob Storage GRS (geo-redundant) | GCS dual-region / multi-region |

**Recovery Targets (for Pharmacy Operations):**
- **RPO (Recovery Point Objective):** 5 minutes (point-in-time recovery)
- **RTO (Recovery Time Objective):** 30 minutes (failover to standby)
- **Backup Schedule:** Automated daily, manual weekly snapshot retained 30 days

---

### CDN & Static Assets

| Component | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| **CDN** | Amazon CloudFront | Azure CDN (Akamai/Verizon) | Cloud CDN |
| **Static Hosting** | S3 Static Website + CloudFront | Azure Static Web Apps / Blob Static | Cloud Storage Static + Cloud CDN |
| **Edge Caching** | CloudFront Edge Locations | Azure CDN PoPs | Cloud CDN Edge |

**CDN Configuration:**
- Cache static assets (JS, CSS, images) with 1-year max-age + versioned filenames
- API requests: pass-through (no caching) via `/api/*` path pattern
- Compress: gzip + Brotli for text assets
- HTTPS-only with HTTP → HTTPS redirect

---

## Estimated Monthly Costs (Small Pharmacy)

| Service | AWS (USD) | Azure (USD) | GCP (USD) |
|---------|-----------|-------------|-----------|
| Compute (2 instances) | ~$30 (Fargate) | ~$25 (App Service B1) | ~$20 (Cloud Run) |
| Database (small) | ~$30 (RDS db.t3.micro) | ~$25 (Flexible B1ms) | ~$25 (Cloud SQL db-f1-micro) |
| Storage (10 GB) | ~$1 (S3) | ~$1 (Blob) | ~$1 (GCS) |
| Load Balancer | ~$20 (ALB) | ~$20 (App Gateway) | ~$20 (HTTP LB) |
| CDN (low traffic) | ~$5 (CloudFront) | ~$5 (Azure CDN) | ~$5 (Cloud CDN) |
| Monitoring | ~$5 (CloudWatch) | ~$5 (Monitor) | ~$5 (Ops Suite) |
| **Total** | **~$91/month** | **~$81/month** | **~$76/month** |

> **Note:** These are estimates for a small pharmacy with < 1,000 API requests/day. Costs scale linearly with traffic. GCP Cloud Run is most cost-effective due to scale-to-zero capability.

---

## Deployment Checklist

1. **Pre-Deployment:**
   - [ ] Set all environment variables in secrets manager
   - [ ] Run database migrations in production DB
   - [ ] Run seed data (first deployment only)
   - [ ] Build production React bundle (`npm run build`)
   - [ ] Create container image and push to registry

2. **Infrastructure:**
   - [ ] Provision managed MySQL instance
   - [ ] Create object storage bucket with lifecycle policies
   - [ ] Configure load balancer with health checks
   - [ ] Set up CDN for static assets
   - [ ] Configure SSL/TLS certificates

3. **Security:**
   - [ ] Enable WAF rules (SQL injection, XSS protection)
   - [ ] Configure CORS for production domain only
   - [ ] Enable database encryption at rest and in transit
   - [ ] Set up IAM roles with least-privilege access
   - [ ] Enable audit logging

4. **Monitoring:**
   - [ ] Set up dashboards for key metrics
   - [ ] Configure alerting for critical thresholds
   - [ ] Enable request logging and error tracking
   - [ ] Set up uptime monitoring

5. **Backup:**
   - [ ] Verify automated backup schedule
   - [ ] Test point-in-time recovery procedure
   - [ ] Document disaster recovery runbook
