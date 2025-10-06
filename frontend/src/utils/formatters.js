// Formater la taille du fichier
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Formater la date
export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Tronquer le texte
export const truncateText = (text, maxLength) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Extraire le nom original depuis le nom S3
export const extractOriginalName = (s3Key, metadataName) => {
  if (metadataName && metadataName !== s3Key) {
    return metadataName;
  }
  
  // Si pas de métadonnée, essayer d'extraire du nom S3
  const parts = s3Key.split('-');
  if (parts.length > 3) {
    // Reconstituer le nom original (partie après le UUID)
    return parts.slice(3).join('-').replace(/(\.\w+)$/, '') + (s3Key.match(/(\.\w+)$/)?.[1] || '');
  }
  
  return s3Key;
};

// Obtenir le type de fichier à partir de l'extension
export const getFileType = (fileName) => {
  const extension = fileName.split('.').pop().toLowerCase();
  const types = {
    'jpg': 'JPEG',
    'jpeg': 'JPEG', 
    'png': 'PNG',
    'gif': 'GIF',
    'webp': 'WebP',
    'svg': 'SVG',
    'bmp': 'BMP'
  };
  return types[extension] || 'Image';
};