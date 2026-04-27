#!/bin/bash
# =========================================================================
# Script de push ImmoPromDZ vers GitHub
# =========================================================================
# Exécute à la racine du projet local: bash push-to-github.sh

set -e

REPO_URL="https://github.com/dzproject-it/immopromdz-dz.git"
# OU avec SSH: git@github.com:dzproject-it/immopromdz-dz.git

echo "🚀 Préparation du push GitHub"
echo "============================="

# 1. Vérifier qu'on est dans le bon répertoire
if [ ! -f "package.json" ] || [ ! -d "k8s" ]; then
    echo "❌ Erreur: Ce script doit être exécuté à la racine du projet ImmoPromDZ"
    exit 1
fi

echo "✓ Projet trouvé"

# 2. Initialiser git si nécessaire
if [ ! -d ".git" ]; then
    echo ""
    echo "📦 Initialisation du repo git..."
    git init
    git config user.email "immopromdz@example.com"
    git config user.name "ImmoPromDZ Deployer"
fi

# 3. Ajouter l'origin
echo ""
echo "🔗 Ajout du remote origin..."
if git remote | grep -q "origin"; then
    git remote set-url origin "$REPO_URL"
else
    git remote add origin "$REPO_URL"
fi

# 4. Créer un .gitignore s'il n'existe pas
if [ ! -f ".gitignore" ]; then
    echo "📝 Création .gitignore..."
    cat > .gitignore << 'IGNORE'
# Dependencies
node_modules/
/server/node_modules/

# Build outputs
/out
/server/dist
/dist

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# k3s/Kubernetes local
/k3s-data
IGNORE
fi

# 5. Stage et commit
echo ""
echo "📝 Staging des fichiers..."
git add -A
git status

echo ""
echo "❓ Vérifier que les fichiers importants sont listés ci-dessus:"
echo "  - Dockerfiles"
echo "  - k8s/ manifests"
echo "  - .github/workflows/"
echo "  - src/ (frontend)"
echo "  - server/ (backend)"
echo ""
read -p "Continuer? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Annulé."
    exit 1
fi

echo ""
echo "💾 Premier commit..."
git commit -m "chore: init immopromdz kubernetes + ci/cd infrastructure" || echo "  (déjà commité)"

# 6. Créer et pousser la branche main
echo ""
echo "🌳 Configuration branche main..."
git branch -M main
git push -u origin main

echo ""
echo "✅ Code pushé sur GitHub!"
echo ""
echo "Les GitHub Actions vont maintenant:"
echo "  1. Lancer le CI (lint + build)"
echo "  2. Construire les images Docker"
echo "  3. Pousser sur ghcr.io/dzproject-it/immopromdz"
echo ""
echo "Suivi sur: https://github.com/dzproject-it/immopromdz-dz/actions"
echo ""
echo "Les pods Kubernetes vont récupérer les images automatiquement (~2-3 min)"
