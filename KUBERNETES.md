# ImmoPromDZ – Cluster Kubernetes Complet

## 📋 Résumé de la structure créée

Déploiement **Kubernetes complet** pour ImmoPromDZ sur `root@87.106.4.161` en cluster k8s, inspiré par l'architecture PaperAtlas-dz.

### ✅ Fichiers créés

#### **Dockerfiles**
- ✓ `Dockerfile.frontend` – Multi-stage: Node 20 builder → Nginx SPA
- ✓ `server/Dockerfile` – Node 20-alpine: Express + Prisma + migrations auto
- ✓ `nginx.conf` – Configuration SPA avec headers OWASP

#### **Manifests Kubernetes** (`k8s/`)
```
k8s/
├── 00-namespace/          # Namespaces + Secrets
│   ├── ns-immopromdz-dz.yml
│   ├── ns-immopromdz-qualif.yml
│   └── app-secret.yml     ⚠️ À configurer avec vos valeurs
├── 01-postgres/           # PostgreSQL 16 StatefulSet
├── 02-backend/            # Express API + PVC uploads
├── 03-frontend/           # Nginx SPA + HPA (2-5 replicas)
├── 04-ingress/            # Traefik Ingress + Middleware
├── 05-monitoring/         # LimitRange + ResourceQuota
├── base/                  # Kustomize base
└── overlays/
    ├── prod/              # Production (main branch)
    └── qualif/            # Staging (develop branch)
```

#### **ArgoCD** (`argocd/`)
- ✓ `projects/immopromdz.yaml` – AppProject
- ✓ `applications/immopromdz-prod.yaml` – main → immopromdz-dz namespace
- ✓ `applications/immopromdz-qualif.yaml` – develop → immopromdz-qualif namespace

#### **CI/CD** (`.github/workflows/`)
- ✓ `ci.yml` – Lint + Type check + Build (tous les branches)
- ✓ `deploy-prod.yml` – main: Build Docker + Push GHCR + Update kustomize
- ✓ `deploy-qualif.yml` – develop: Build Docker qualif-latest + Update kustomize

#### **Documentation**
- ✓ `DEPLOYMENT.md` – Guide complet de déploiement
- ✓ `deploy.sh` – Script automatisé (exécutable sur le serveur)

---

## 🚀 Quick Start

### **Option 1: Déploiement automatisé** (recommandé)

Une fois l'accès SSH en place :

```bash
ssh root@87.106.4.161
cd /opt/immopromdz-dz
bash deploy.sh
```

### **Option 2: Déploiement manuel**

```bash
# 1. Configurer les secrets
nano k8s/00-namespace/app-secret.yml

# 2. Créer les namespaces
kubectl apply -f k8s/00-namespace/ns-immopromdz-dz.yml
kubectl apply -f k8s/00-namespace/ns-immopromdz-qualif.yml

# 3. Appliquer les secrets
kubectl apply -f k8s/00-namespace/app-secret.yml

# 4. Déployer
kubectl apply -k k8s/overlays/prod
kubectl apply -k k8s/overlays/qualif
```

---

## ⚙️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│          Traefik Ingress (immopromdz.87.106.4.161.nip.io)   │
├─────────────────────────────────────────────────────────────┤
│  /api/*       │  /socket.io  │  /uploads  │  /              │
└────┬──────────┴────┬─────────┴────┬──────┴────┬─────────────┘
     │                │              │          │
     ▼                ▼              ▼          ▼
  Express API (port 3001)          Nginx SPA (port 80)
  ├─ Prisma ORM                     ├─ 2 replicas (HPA: 2-5)
  ├─ JWT Auth                       ├─ React SPA
  ├─ File uploads                   └─ Health check
  ├─ Socket.io
  └─ Health check
     │
     ▼
  PostgreSQL 16
  ├─ PVC 20Gi
  └─ User: immopromdz
```

---

## 🔐 Secrets à configurer

**Fichier:** `k8s/00-namespace/app-secret.yml`

```yaml
POSTGRES_PASSWORD: "MOT_DE_PASSE_FORT_32_CHARS"
DATABASE_URL: "postgresql://immopromdz:MOT_DE_PASSE@postgres-immopromdz:5432/immopromdz"
JWT_SECRET: "CLEF_SECRETE_LONGUE_64_CHARS_ALEATOIRES"
RESEND_API_KEY: "re_..." # Optionnel
```

⚠️ **Ne jamais commiter ce fichier avec les vraies valeurs !**

---

## 📊 Ressources

| Composant | CPU Request | CPU Limit | Memory Request | Memory Limit | Replicas |
|-----------|------------|-----------|----------------|--------------|----------|
| Frontend  | 50m        | 200m      | 64Mi           | 128Mi        | 2-5 HPA  |
| Backend   | 100m       | 500m      | 256Mi          | 512Mi        | 1        |
| PostgreSQL| 100m       | 500m      | 256Mi          | 512Mi        | 1        |

**Quotas Namespace:** 4 CPU / 4Gi RAM max, max 20 pods

---

## 🔄 CI/CD Pipeline

### main branch (Production)
1. **Lint** + Type check
2. **Build** React app → `out/`
3. **Build Docker**:
   - `ghcr.io/dzproject-it/immopromdz/nginx:SHA`
   - `ghcr.io/dzproject-it/immopromdz/api:SHA`
4. **Push GHCR**
5. **Update kustomize** `k8s/overlays/prod/kustomization.yaml` avec les SHA tags
6. **Commit & Push** (auto-sync via ArgoCD)

### develop branch (Staging)
- Même pipeline mais `qualif-latest` tags
- Update `k8s/overlays/qualif/kustomization.yaml`

---

## 📦 Prérequis sur le serveur

```bash
# Kubernetes cluster actif
kubectl cluster-info

# Traefik ingress controller
kubectl get ingressclass

# Docker (pour CI/CD local)
docker --version

# Git
git --version
```

---

## 🌐 URLs après déploiement

| Service | URL |
|---------|-----|
| **Frontend** | `https://immopromdz.87.106.4.161.nip.io` |
| **API** | `https://immopromdz.87.106.4.161.nip.io/api` |
| **WebSocket** | `wss://immopromdz.87.106.4.161.nip.io/socket.io` |
| **Qualif** | `https://immopromdz-qualif.87.106.4.161.nip.io` |

---

## 📖 Documentation

- **Déploiement complet**: Voir `DEPLOYMENT.md`
- **Kubernetes concepts**: Voir les comments dans les fichiers `.yml`
- **ArgoCD**: Voir `argocd/projects/immopromdz.yaml`

---

## 🛠️ Commandes utiles

```bash
# Vérifier les pods
kubectl get pods -n immopromdz-dz

# Logs
kubectl logs -n immopromdz-dz deployment/immopromdz-web -f
kubectl logs -n immopromdz-dz deployment/immopromdz-api -f

# Décrire une ressource
kubectl describe pod POD_NAME -n immopromdz-dz

# Port forward (debug)
kubectl port-forward -n immopromdz-dz svc/immopromdz-api 3001:3001

# Shell dans le pod
kubectl exec -it POD_NAME -n immopromdz-dz -- sh

# Voir les events
kubectl get events -n immopromdz-dz --sort-by='.lastTimestamp'
```

---

## 🔄 Mise à jour

### Via GitHub (recommandé)
```bash
git push origin main  # ou develop
# ArgoCD synchronise automatiquement
```

### Manuel
```bash
cd /opt/immopromdz-dz
git pull origin main
kubectl apply -k k8s/overlays/prod
```

---

## ❌ Suppression

⚠️ **Attention – Cela supprime tout !**

```bash
kubectl delete namespace immopromdz-dz immopromdz-qualif
```

---

## 📞 Support

Pour des problèmes de déploiement, consulter:
1. `DEPLOYMENT.md` (guide complet)
2. Logs: `kubectl logs -n immopromdz-dz ...`
3. Events: `kubectl get events -n immopromdz-dz`
4. ArgoCD UI (si installé)

---

**Architecture créée:** Kubernetes + Traefik + Kustomize + ArgoCD (GitOps)

**Inspiré par:** PaperAtlas-dz (même serveur)

**Prêt pour:** main (prod) + develop (qualif) branches
