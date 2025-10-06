import { S3Client } from "@aws-sdk/client-s3";

// Configuration S3 pour MinIO
const s3Client = new S3Client({
  endpoint: import.meta.env.VITE_S3_ENDPOINT,
  credentials: {
    accessKeyId: import.meta.env.VITE_S3_ACCESS_KEY,
    secretAccessKey: import.meta.env.VITE_S3_SECRET_KEY,
  },
  forcePathStyle: true, // Important pour MinIO
  region: 'us-east-1',
});

export default s3Client;