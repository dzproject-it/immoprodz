# ⚙️ Guide de Déploiement ImmoPromDZ

## Étapes préalables

### 1. SSH sur le serveur
```bash
ssh root@87.106.4.161
```

### 2. Générer une clé SSH (si elle n'existe pas)
```bash
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""
```

### 3. Ajouter ta clé publique
Depuis ta machine locale :
```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub root@87.106.4.161
```

---

## Déploiement automatisé

Une fois l'accès SSH fonctionnel :

```bash
# Se connecter
ssh root@87.106.4.161

# Télécharger et exécuter le script
git clone https://github.com/dzproject-it/immopromdz-dz.git /opt/immopromdz-dz
cd /opt/immopromdz-dz
bash deploy.sh
```

---

## Déploiement manuel (étape par étape)

### 1️⃣ Cloner le repo
```bash
git clone https://github.com/dzproject-it/immopromdz-dz.git /opt/immopromdz-dz
cd /opt/immopromdz-dz
```

### 2️⃣ Configurer les secrets
```bash
# Éditer le fichier
nano k8s/00-namespace/app-secret.yml

# Remplacer les valeurs CHANGE_ME par des vraies valeurs:
# - POSTGRES_PASSWORD: mot de passe PostgreSQL (32+ chars)
# - DATABASE_URL: postgresql://immopromdz:PASSWORD@postgres-immopromdz:5432/immopromdz
# - JWT_SECRET: clé secrète (64+ chars aléatoires)
# - RESEND_API_KEY: clé API Resend (optionnel)

# Sauvegarder (Ctrl+O, Enter, Ctrl+X)
```

### 3️⃣ Créer les namespaces
```bash
kubectl apply -f k8s/00-namespace/ns-immopromdz-dz.yml
kubectl apply -f k8s/00-namespace/ns-immopromdz-qualif.yml
```

### 4️⃣ Appliquer les secrets
```bash
kubectl apply -f k8s/00-namespace/app-secret.yml
```

### 5️⃣ Déployer Production
```bash
kubectl apply -k k8s/overlays/prod
```

### 6️⃣ Déployer Qualif (optionnel)
```bash
kubectl apply -k k8s/overlays/qualif
```

### 7️⃣ Vérifier le déploiement
```bash
# Voir les pods
kubectl get pods -n immopromdz-dz

# Voir l'ingress
kubectl get ingress -n immopromdz-dz

# Voir les services
kubectl get svc -n immopromdz-dz

# Logs du backend
kubectl logs -n immopromdz-dz deployment/immopromdz-api -f

# Logs du frontend
kubectl logs -n immopromdz-dz deployment/immopromdz-web -f
```

---

## Configuration ArgoCD (optionnel mais recommandé)

Si ArgoCD est déjà installé sur le cluster :

```bash
# Ajouter le projet
kubectl apply -f argocd/projects/immopromdz.yaml

# Ajouter les applications
kubectl apply -f argocd/applications/immopromdz-prod.yaml
kubectl apply -f argocd/applications/immopromdz-qualif.yaml

# Vérifier
kubectl get applications -n argocd | grep immopromdz
```

---

## URLs après déploiement

- **Production**: `https://immopromdz.87.106.4.161.nip.io`
- **Qualif**: `https://immopromdz-qualif.87.106.4.161.nip.io`
- **API**: `/api/*` (routé vers le backend Express)
- **WebSocket**: `/socket.io` (routé vers le backend)

---

## Dépannage

### Les pods sont en Pending
```bash
kubectl describe pod POD_NAME -n immopromdz-dz
```

### Postgres ne démarre pas
```bash
kubectl logs -n immopromdz-dz statefulset/postgres-immopromdz
kubectl get pvc -n immopromdz-dz  # Vérifier les volumes
```

### Erreur DATABASE_URL
Vérifier que le secret est bien appliqué :
```bash
kubectl get secret immopromdz-secret -n immopromdz-dz -o yaml
```

### Voir l'état du déploiement
```bash
kubectl rollout status deployment/immopromdz-web -n immopromdz-dz
kubectl rollout status deployment/immopromdz-api -n immopromdz-dz
```

---

## Mise à jour

Pour déployer une nouvelle version (après git push) :

### Si ArgoCD est utilisé
ArgoCD synchronisera automatiquement toutes les 3 minutes.

### Si déploiement manuel
```bash
cd /opt/immopromdz-dz
git pull origin main
kubectl apply -k k8s/overlays/prod
```

---

## Suppression complète

⚠️ **Attention – Cela supprime tout !**

```bash
kubectl delete namespace immopromdz-dz
kubectl delete namespace immopromdz-qualif
```
