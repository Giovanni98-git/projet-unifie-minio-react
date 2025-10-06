import { 
  ListObjectsCommand, 
  PutObjectCommand, 
  DeleteObjectCommand, 
  HeadObjectCommand 
} from "@aws-sdk/client-s3";
import s3Client from './s3Client';

const BUCKET_NAME = import.meta.env.BUCKET_NAME || 'image-gallery';

// Fonction utilitaire pour lire le fichier comme ArrayBuffer
const readFileAsArrayBuffer = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};

// Valider les types MIME des images
const isValidImageType = (mimeType) => {
  const validTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'image/bmp'
  ];
  return validTypes.includes(mimeType);
};

// Nettoyer le nom de fichier selon les conventions S3
const sanitizeFileName = (fileName) => {
  return fileName
    // Remplacer les caractères spéciaux par des tirets
    .replace(/[^a-zA-Z0-9.-]/g, '-')
    // Supprimer les tirets multiples
    .replace(/-+/g, '-')
    // Supprimer les tirets en début et fin
    .replace(/^-+|-+$/g, '')
    // Limiter la longueur
    .substring(0, 100)
    .toLowerCase();
};

// Générer un nom de fichier unique selon les conventions AWS S3
export const generateUniqueFileName = (originalName, mimeType) => {
  const timestamp = Date.now();
  
  // Générer un UUID court (8 caractères)
  const uuid = Math.random().toString(36).substring(2, 10);
  
  // Obtenir l'extension appropriée depuis le MIME type
  const getExtensionFromMime = (mime) => {
    const extensions = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
      'image/bmp': 'bmp'
    };
    return extensions[mime] || 'bin';
  };
  
  const extension = getExtensionFromMime(mimeType);
  
  // Nettoyer le nom original pour la partie descriptive
  const cleanName = sanitizeFileName(originalName.replace(/\.[^/.]+$/, ""));
  
  // Format conventionnel : {timestamp}-{uuid}-{nom-descriptif}.{extension}
  return `${timestamp}-${uuid}-${cleanName}.${extension}`;
};

// Récupérer les métadonnées de l'image
const getImageMetadata = async (imageKey) => {
  try {
    const command = new HeadObjectCommand({
      Bucket: BUCKET_NAME,
      Key: imageKey
    });
    const metadata = await s3Client.send(command);
    return metadata.Metadata;
  } catch (error) {
    console.error('Erreur récupération métadonnées:', error);
    return null;
  }
};

// Valider le fichier avant upload
const validateFile = (file) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (!isValidImageType(file.type)) {
    return { 
      valid: false, 
      error: 'Type de fichier non supporté. Formats acceptés: JPEG, PNG, GIF, WebP, SVG, BMP' 
    };
  }
  
  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: 'Fichier trop volumineux. Taille maximum: 10MB' 
    };
  }
  
  return { valid: true };
};

// Lister toutes les images du bucket
export const listImages = async () => {
  try {
    const command = new ListObjectsCommand({
      Bucket: BUCKET_NAME,
    });
    
    const response = await s3Client.send(command);

    if (response && response.Contents) {
      // Trier par date de modification (plus récent en premier)
      const sortedContents = response.Contents.sort((a, b) => 
        new Date(b.LastModified) - new Date(a.LastModified)
      );

      const imageList = await Promise.all(
        sortedContents.map(async (item) => {
          const metadata = await getImageMetadata(item.Key);
          return {
            key: item.Key,
            url: `${import.meta.env.VITE_S3_ENDPOINT}/${BUCKET_NAME}/${item.Key}`,
            lastModified: item.LastModified,
            size: item.Size,
            originalName: metadata?.['original-filename'] || item.Key,
            uploadTime: metadata?.['upload-timestamp'] || item.LastModified,
            contentType: metadata?.['content-type'] || 'image/jpeg'
          };
        })
      );

      return { success: true, data: imageList };
    } else {
      return { success: true, data: [] };
    }
  } catch (error) {
    console.error('Erreur lors du listage des images:', error);
    return { success: false, error: error.message };
  }
};

// Uploader une image
export const uploadImage = async (file) => {
  try {
    // Validation du fichier
    const validation = validateFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Générer un nom de fichier unique selon les conventions
    const uniqueFileName = generateUniqueFileName(file.name, file.type);
    
    // Lire le fichier comme ArrayBuffer
    const fileBuffer = await readFileAsArrayBuffer(file);
    
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: uniqueFileName,
      Body: fileBuffer,
      ContentType: file.type,
      Metadata: {
        'original-filename': file.name,
        'upload-timestamp': new Date().toISOString(),
        'file-size': file.size.toString(),
        'content-type': file.type,
        'user-agent': 'react-gallery-app'
      }
    });

    await s3Client.send(command);
    
    return { 
      success: true, 
      fileName: uniqueFileName,
      message: 'Image uploadée avec succès'
    };
  } catch (error) {
    console.error('Erreur lors de l\'upload:', error);
    return { success: false, error: error.message };
  }
};

// Supprimer une image
export const deleteImage = async (imageKey) => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: imageKey
    });

    await s3Client.send(command);
    return { success: true, message: 'Image supprimée avec succès' };
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    return { success: false, error: error.message };
  }
};

// Obtenir les informations d'une image spécifique
export const getImageInfo = async (imageKey) => {
  try {
    const command = new HeadObjectCommand({
      Bucket: BUCKET_NAME,
      Key: imageKey
    });

    const response = await s3Client.send(command);
    return {
      success: true,
      data: {
        key: imageKey,
        contentType: response.ContentType,
        size: response.ContentLength,
        lastModified: response.LastModified,
        metadata: response.Metadata,
        etag: response.ETag
      }
    };
  } catch (error) {
    console.error('Erreur récupération info image:', error);
    return { success: false, error: error.message };
  }
};