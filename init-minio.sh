#!/bin/bash
echo "=== INITIALISATION MINIO ==="

# Attendre que MinIO soit prêt
echo "En attente de MinIO..."
until curl -f http://localhost:9000/minio/health/live > /dev/null 2>&1; do
    sleep 2
done

echo "MinIO est prêt!"

# Configurer le client MC
docker exec minio_client mc alias set myminio http://minio:9000 admin password123

# Créer le bucket
docker exec minio_client mc mb myminio/image-gallery --ignore-existing

# Créer l'utilisateur
docker exec minio_client mc admin user add myminio app-user app-secret-key

# Créer la politique
docker exec minio_client mc admin policy create myminio gallery-policy /tmp/gallery-policy.json

# Attacher la politique
docker exec minio_client mc admin policy attach myminio gallery-policy --user app-user

echo "=== CONFIGURATION TERMINÉE ==="
echo "Bucket: image-gallery"
echo "Utilisateur: app-user"
echo "Secret: app-secret-key"

# Vérification
echo "=== VÉRIFICATION ==="
docker exec minio_client mc ls myminio/