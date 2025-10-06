# 🖼️ Galerie d'Images MinIO & React

Une application full-stack moderne de galerie d'images utilisant **MinIO** pour le stockage S3 compatible et **React** avec **TailwindCSS** pour l'interface utilisateur.

![Architecture](https://img.shields.io/badge/Architecture-Full--Stack-blue)
![Docker](https://img.shields.io/badge/Deployment-Docker-green)
![MinIO](https://img.shields.io/badge/Storage-MinIO-orange)

## ✨ Fonctionnalités

### 🚀 Core Features

- **📤 Upload intelligent** - Renommage automatique selon les conventions AWS S3
- **🖼️ Galerie responsive** - Affichage adaptatif sur tous les appareils
- **🗑️ Suppression sécurisée** - Confirmation avant suppression
- **📋 Copie d'URL** - Accès direct aux images
- **♻️ Rafraîchissement en temps réel** - Mise à jour automatique de la galerie

### 🛡️ Features Avancées

- **Validation des fichiers** - Types MIME et tailles contrôlés
- **Nommage professionnel** - Conformité aux standards AWS S3
- **Métadonnées complètes** - Conservation des informations originales
- **Gestion d'erreurs** - Messages contextuels et guides
- **Interface moderne** - Design TailwindCSS responsive

## 🏗️ Architecture

```mermaid
graph TB
    A[React Frontend] --> B[MinIO S3 Storage]
    C[Docker Compose] --> D[MinIO Server]
    C --> E[MinIO Client]
    E --> D[Configuration Auto]
    A --> D
```

## 📋 Prérequis

- **Docker** 🐳 version 20.10+
- **Docker Compose** 📦 version 2.0+
- **Node.js** ⚡ version 18+ (pour le développement frontend)

## 🚀 Installation & Démarrage

### 1. Cloner le projet

```bash
git clone <votre-repo>
cd projet-unifie-minio-react
```

### 2. Initialisation de MinIO (Automatique)

L'infrastructure se configure automatiquement au premier démarrage :

```bash
# Démarrer tous les services
docker compose up -d

# Vérifier la configuration
docker compose logs minio-client
```

Vous devriez voir dans les logs :

```
=== CONFIGURATION TERMINÉE AVEC SUCCÈS ===
Bucket: image-gallery
Utilisateur: app-user
Secret: app-secret-key
```

### 3. Configuration manuelle (Si nécessaire)

Si l'initialisation automatique échoue, utilisez le script manuel :

```bash
# Rendre le script exécutable
chmod +x init-minio.sh

# Exécuter la configuration
./init-minio.sh
```

### 4. Démarrer le frontend React

```bash
# Aller dans le dossier frontend
cd frontend

# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev
```

### 5. Accéder aux applications

| Service           | URL                   | Identifiants            |
| ----------------- | --------------------- | ----------------------- |
| **React App**     | http://localhost:3000 | -                       |
| **MinIO Console** | http://localhost:9001 | `admin` / `password123` |

## 🔧 Configuration Automatique

Au premier démarrage, le système configure automatiquement :

### ✅ Ce qui est créé

- **Bucket S3** : `image-gallery`
- **Utilisateur applicatif** : `app-user` avec permissions restreintes
- **Politique d'accès** : `gallery-policy` avec droits lecture/écriture/suppression
- **Alias MC** : Configuration du client MinIO

### 📁 Fichiers de Configuration

**Script d'initialisation (`init-minio.sh`) :**

```bash
#!/bin/bash
# Script de configuration automatique de MinIO
# Crée le bucket, l'utilisateur et les politiques
```

**Politique S3 (`gallery-policy.json`) :**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": ["arn:aws:s3:::image-gallery", "arn:aws:s3:::image-gallery/*"]
    }
  ]
}
```

## 🛠️ Commandes Utiles

### Gestion Docker & MinIO

```bash
# Voir les logs de configuration
docker compose logs minio-client

# Vérifier l'état des services
docker compose ps

# Redémarrer la configuration
docker compose restart minio-client

# Tout réinitialiser
docker compose down -v
docker compose up -d
```

### Vérification de la Configuration

```bash
# Tester l'accès au bucket
docker exec minio_client mc ls myminio/image-gallery/

# Vérifier les utilisateurs
docker exec minio_client mc admin user list myminio

# Vérifier les politiques
docker exec minio_client mc admin policy list myminio
```

### Développement Frontend

```bash
cd frontend

# Mode développement
npm run dev

# Build production
npm run build

# Preview build
npm run preview
```

## 🔧 Configuration

### Variables d'Environnement

**Frontend (`frontend/.env`) :**

```env
VITE_S3_ENDPOINT=http://localhost:9000
VITE_S3_ACCESS_KEY=app-user
VITE_S3_SECRET_KEY=app-secret-key
```

**Infrastructure (`docker-compose.yml`) :**

```yaml
environment:
  MINIO_ROOT_USER: admin
  MINIO_ROOT_PASSWORD: password123
```

### Structure des Permissions

| Utilisateur | Rôle           | Permissions                          |
| ----------- | -------------- | ------------------------------------ |
| `admin`     | Administrateur | Accès complet                        |
| `app-user`  | Application    | Lecture/Écriture sur `image-gallery` |

## 📁 Structure du Projet

```
projet-unifie-minio-react/
├── 🐳 docker-compose.yml          # Orchestration Docker
├── ⚙️ init-minio.sh               # Script d'initialisation
├── 📄 gallery-policy.json         # Politique d'accès S3
├── 📖 README.md                   # Documentation
├── 🔒 .gitignore                  # Fichiers ignorés par Git
├── 📁 minio_data/                 # Données MinIO (auto-généré)
└── frontend/                      # Application React
    ├── 📦 package.json            # Dépendances
    ├── ⚙️ vite.config.js          # Configuration Vite
    ├── 🎨 tailwind.config.js      # Configuration Tailwind
    ├── 🔧 postcss.config.js       # Configuration PostCSS
    ├── 🌐 index.html              # Point d'entrée HTML
    └── src/
        ├── 🧩 components/
        │   └── ImageGallery.jsx   # Composant principal
        ├── 🔌 lib/
        │   ├── s3Client.js        # Client S3 configuré
        │   └── s3Helpers.js       # Helpers S3
        ├── 🛠️ utils/
        │   └── formatters.js      # Utilitaires de formatage
        └── 🎯 main.jsx            # Point d'entrée React
```

## 🎯 Conventions de Nommage

Les images sont automatiquement renommées selon les standards AWS S3 :

**Format :** `{timestamp}-{uuid}-{nom-descriptif}.{extension}`

**Exemples :**

```
1704234567890-a5b8c3d9-photo-vacances.jpg
1704234567891-e7f2g1h4-logo-entreprise.png
```

**Caractéristiques :**

- ✅ **Unique** : Timestamp + UUID
- ✅ **Lisible** : Nom descriptif conservé
- ✅ **Sécurisé** : Caractères alphanumériques uniquement
- ✅ **Triable** : Ordre chronologique préservé

## 🐛 Dépannage

### Problèmes d'Initialisation

**La configuration automatique échoue :**

```bash
# Vérifier les logs
docker compose logs minio-client

# Exécuter le script manuel
chmod +x init-minio.sh
./init-minio.sh

# Vérifier manuellement
docker exec -it minio_client /bin/sh
mc alias list
mc ls myminio/
```

**Bucket non créé :**

```bash
# Créer le bucket manuellement
docker exec minio_client mc mb myminio/image-gallery

# Vérifier
docker exec minio_client mc ls myminio/
```

**Erreurs de permissions :**

```bash
# Réappliquer la politique
docker exec minio_client mc admin policy attach myminio gallery-policy --user app-user
```

### Problèmes Courants

**MinIO ne démarre pas :**

```bash
# Vérifier les logs
docker compose logs minio

# Redémarrer proprement
docker compose down
docker compose up -d
```

**Erreurs de connexion S3 :**

- Vérifier que MinIO est accessible sur le port 9000
- Confirmer les identifiants dans `frontend/.env`
- Vérifier la politique d'accès dans MinIO Console

## 🔒 Sécurité

### Pour l'environnement de développement

- 🔐 Authentification MinIO avec identifiants sécurisés
- 👤 Utilisateur dédié pour l'application avec permissions restreintes
- 🎯 Politique d'accès restrictive sur le bucket uniquement
- 🌐 CORS configuré pour le domaine local

### ⚠️ Pour la production

- 🔄 Changer tous les mots de passe par défaut
- 📝 Utiliser des certificats SSL/TLS
- 🔒 Variables d'environnement sécurisées
- 🌍 Restreindre les accès réseau
- 👮 Configurer l'authentification avancée

## 🤝 Contribution

### Développement

1. Forkez le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Pushez la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

### Standards de Code

- Utiliser des commits conventionnels
- Respecter l'ESLint configuré
- Tester sur plusieurs appareils
- Documenter les nouvelles features

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- [MinIO](https://min.io/) pour le stockage S3 open-source
- [Vite](https://vitejs.dev/) pour l'outillage frontend moderne
- [TailwindCSS](https://tailwindcss.com/) pour le système de design
- [React](https://reactjs.org/) pour la bibliothèque UI

## 📞 Support

Si vous rencontrez des problèmes :

1. 📋 Vérifiez la section [Dépannage](#-dépannage)
2. 🔍 Consultez les [logs Docker](#logs-de-débogage)
3. 🐛 Ouvrez une [issue](https://github.com/votre-repo/issues)
4. 💬 Contactez l'équipe de développement

---

**Développé avec ❤️ pour la communauté Open Source**

_⭐ N'oubliez pas de star le repo si ce projet vous est utile !_
