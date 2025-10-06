import { useState, useEffect } from 'react';
import { listImages, uploadImage, deleteImage } from '../lib/s3Helpers';
import { formatFileSize, formatDate, truncateText, extractOriginalName, getFileType } from '../utils/formatters';

const ImageGallery = () => {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Charger les images au montage du composant
  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    setLoading(true);
    const result = await listImages();
    
    if (result.success) {
      setImages(result.data);
    } else {
      setError(`Erreur lors du chargement: ${result.error}`);
    }
    setLoading(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError('');
    
    const result = await uploadImage(selectedFile);
    
    if (result.success) {
      setSelectedFile(null);
      document.getElementById('file-input').value = '';
      await loadImages(); // Recharger la liste
    } else {
      setError(result.error);
    }
    
    setUploading(false);
  };

  const handleDelete = async (imageKey, originalName) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${originalName}" ?`)) return;

    setError('');
    const result = await deleteImage(imageKey);
    
    if (result.success) {
      await loadImages(); // Recharger la liste
    } else {
      setError(`Erreur lors de la suppression: ${result.error}`);
    }
  };

  const copyToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      alert('URL copiée dans le presse-papiers !');
    } catch (error) {
      console.error('Erreur lors de la copie:', error);
      setError('Erreur lors de la copie de l\'URL');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Galerie d'Images MinIO
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Stockage cloud professionnel avec nommage automatique conforme aux standards AWS S3
          </p>
        </div>

        {/* Section Upload - Responsive */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-800 mb-3 lg:mb-0">
                Uploader une image
              </h2>
              <p className="text-sm text-gray-500">
                Formats supportés: JPEG, PNG, GIF, WebP, SVG, BMP • Max: 10MB
              </p>
              {selectedFile && (
                <div className="text-sm text-gray-600 mt-2">
                  <p><strong>{truncateText(selectedFile.name, 30)}</strong></p>
                  <p>Taille: {formatFileSize(selectedFile.size)} • Type: {getFileType(selectedFile.name)}</p>
                </div>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="file-input"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml,image/bmp"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {uploading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Upload...
                  </span>
                ) : (
                  'Upload'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Affichage des erreurs */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Galerie d'images - Responsive Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {images.map((image) => (
              <div key={image.key} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
                {/* Image */}
                <div className="aspect-w-16 aspect-h-12 bg-gray-100">
                  <img
                    src={image.url}
                    alt={extractOriginalName(image.key, image.originalName)}
                    className="w-full h-48 object-cover"
                    loading="lazy"
                  />
                </div>
                
                {/* Info */}
                <div className="p-4">
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-900 mb-1 truncate" title={extractOriginalName(image.key, image.originalName)}>
                      {truncateText(extractOriginalName(image.key, image.originalName), 25)}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                      <span>{formatFileSize(image.size)}</span>
                      <span>•</span>
                      <span>{getFileType(image.key)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-1">
                      {formatDate(image.uploadTime)}
                    </p>
                    <p className="text-xs text-gray-400 font-mono truncate" title={image.key}>
                      {truncateText(image.key, 30)}
                    </p>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => copyToClipboard(image.url)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      URL
                    </button>
                    <button
                      onClick={() => handleDelete(image.key, extractOriginalName(image.key, image.originalName))}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && images.length === 0 && (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune image</h3>
              <p className="text-gray-600 mb-4">
                Votre galerie est vide. Uploader votre première image.
              </p>
              <p className="text-sm text-gray-500">
                Les fichiers seront automatiquement renommés selon les conventions AWS S3
              </p>
            </div>
          </div>
        )}

        {/* Refresh Button */}
        {!loading && images.length > 0 && (
          <div className="flex justify-center mt-8">
            <button
              onClick={loadImages}
              className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Rafraîchir la liste
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGallery;