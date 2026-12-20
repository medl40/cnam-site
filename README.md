# CNAM Mauritanie — site + espace admin

## Structure
- `backend/` : API FastAPI (Python) + MongoDB
- `frontend/` : site React (Tailwind, framer-motion, lenis)

## Lancer en local (VS Code)
Prérequis : Python 3.11+, Node 18+, Yarn, MongoDB.

### Backend
```
cd backend
python -m venv venv && source venv/bin/activate   # Windows : venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env    # puis remplir les valeurs
uvicorn server:app --reload --port 8001
```

### Frontend
```
cd frontend
yarn install
cp .env.example .env    # REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

## Espace admin
- URL : `/admin` (lien aussi dans le pied de page)
- Connexion via Clerk (email + mot de passe ou Google)
- Admin : l'email indiqué dans `ADMIN_EMAIL` (developersitweb@gmail.com) reçoit le rôle admin à la 1re connexion
- En local, il faut vos propres clés Clerk (gratuit sur clerk.com) : `CLERK_PUBLISHABLE_KEY` et `CLERK_SECRET_KEY`

## Contenu
Les actualités et annonces du site d'origine sont ajoutées automatiquement au premier démarrage si la base est vide.

## Déploiement complet sur un VPS avec Docker
Le déploiement utilise un seul domaine public : Caddy sert le frontend, transmet `/api` au backend et obtient automatiquement le certificat HTTPS. MongoDB reste privé dans le réseau Docker.

1. Installer Docker Engine et le plugin Docker Compose sur le VPS.
2. Faire pointer l'enregistrement DNS `A` du domaine vers l'adresse IPv4 publique du VPS. Ouvrir les ports TCP 80 et 443 (et UDP 443 pour HTTP/3) dans le pare-feu.
3. Copier le projet sur le VPS, puis créer la configuration privée :
   ```
   cp .env.deploy.example .env
   ```
   Modifier `.env` avec le vrai domaine, l'adresse e-mail de l'administrateur et les clés de production Clerk. Ne jamais publier ni transmettre `CLERK_SECRET_KEY`.
4. Depuis le dossier du projet, construire et démarrer les services :
   ```
   docker compose up -d --build
   docker compose ps
   ```
5. Vérifier `https://<votre-domaine>/` et `https://<votre-domaine>/api/`.

Dans le tableau de bord Clerk, autoriser le domaine choisi et configurer l'adresse e-mail indiquée dans `ADMIN_EMAIL` comme administrateur. Les données MongoDB sont conservées dans le volume Docker `mongo-data`. Conserver une sauvegarde de ce volume avant les mises à jour.

## Démo visuelle sur GitHub Pages
Le workflow `.github/workflows/deploy-pages.yml` publie le frontend après un push sur `main` (ou un lancement manuel depuis l'onglet Actions). Cette démo ne comprend pas l'API ni MongoDB : actualités, annonces, formulaire de contact et espace admin ne sont pas opérationnels.

1. Créer un dépôt GitHub pour le projet et y envoyer les fichiers du projet, sans `.env`, `node_modules`, ni `build`.
2. Dans `Settings > Pages`, sélectionner `GitHub Actions` comme source de publication.
3. Envoyer un commit sur `main`. À la fin du workflow, l'adresse de la démo apparaît dans `Settings > Pages`.

Avec un compte GitHub gratuit, garder le dépôt public pour publier avec Pages. Le code source sera alors visible : ne publier aucun secret ni fichier `.env`. Pour un dépôt privé, vérifier que l'offre GitHub permet Pages privé.
