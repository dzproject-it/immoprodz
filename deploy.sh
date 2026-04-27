#!/bin/bash
# =========================================================================
# ImmoPromDZ Kubernetes Deployment Script
# =========================================================================
# Exécute sur le serveur: bash deploy.sh
# =========================================================================

set -e

REPO_URL="https://github.com/dzproject-it/immopromdz-dz"
REPO_DIR="/opt/immopromdz-dz"
DOMAIN="87.106.4.161.nip.io"

echo "🚀 ImmoPromDZ – Déploiement Kubernetes"
echo "========================================"

# 1. Cloner/Mettre à jour le repo
echo ""
echo "📦 Clonage du repository..."
if [ -d "$REPO_DIR" ]; then
    cd "$REPO_DIR"
    git fetch origin
    git checkout main
    git pull origin main
else
    git clone "$REPO_URL" "$REPO_DIR"
    cd "$REPO_DIR"
fi

# 2. Vérifier kubectl
echo ""
echo "✓ Vérification kubectl..."
kubectl cluster-info || {
    echo "❌ Cluster Kubernetes non accessible"
    exit 1
}

# 3. Créer les namespaces
echo ""
echo "📌 Création des namespaces..."
kubectl apply -f k8s/00-namespace/ns-immopromdz-dz.yml
kubectl apply -f k8s/00-namespace/ns-immopromdz-qualif.yml

# 4. Secrets – Vérifier et appliquer
echo ""
echo "🔐 Secrets – ATTENTION: Modifier les valeurs par défaut!"
echo "   Fichier: k8s/00-namespace/app-secret.yml"
echo ""
echo "   Important – Remplacer:"
echo "   - POSTGRES_PASSWORD: mot de passe PostgreSQL fort"
echo "   - JWT_SECRET: clé secrète longue (64+ caractères)"
echo "   - RESEND_API_KEY: clé API Resend (ou laisser vide)"
echo ""
echo "   Puis exécuter:"
echo "   kubectl apply -f k8s/00-namespace/app-secret.yml"
echo ""
read -p "Appuie sur Enter après avoir configuré les secrets..."

# 5. Appliquer les manifests de base (prod)
echo ""
echo "⚙️  Déploiement Production..."
kubectl apply -k k8s/overlays/prod

# 6. Appliquer les manifests qualif
echo ""
echo "⚙️  Déploiement Qualif..."
kubectl apply -k k8s/overlays/qualif

# 7. Attendre la disponibilité
echo ""
echo "⏳ Attente du déploiement (patience 2-3 min)..."
kubectl rollout status -n immopromdz-dz deployment/immopromdz-web --timeout=5m
kubectl rollout status -n immopromdz-dz deployment/immopromdz-api --timeout=5m

# 8. ArgoCD – Préparer les applications
echo ""
echo "🔄 Préparation ArgoCD..."
echo ""
echo "   Appliquer les configs ArgoCD:"
echo "   kubectl apply -f argocd/projects/immopromdz.yaml"
echo "   kubectl apply -f argocd/applications/immopromdz-prod.yaml"
echo "   kubectl apply -f argocd/applications/immopromdz-qualif.yaml"
echo ""

# 9. Afficher l'état
echo ""
echo "✓ Déploiement Kubernetes terminé!"
echo ""
echo "📊 État des pods:"
kubectl get pods -n immopromdz-dz
echo ""
echo "🌐 Ingress Traefik:"
kubectl get ingress -n immopromdz-dz
echo ""
echo "🔗 URLs:"
echo "   - Production: https://immopromdz.${DOMAIN}"
echo "   - Qualif:     https://immopromdz-qualif.${DOMAIN}"
echo ""
echo "📚 Logs:"
echo "   kubectl logs -n immopromdz-dz deployment/immopromdz-web -f"
echo "   kubectl logs -n immopromdz-dz deployment/immopromdz-api -f"
