import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from './env';

// forcePathStyle is required for MinIO (and most non-AWS S3-compatible
// stores) -- without it the SDK addresses buckets as subdomains
// (bucket.endpoint), which MinIO doesn't route by default.
export const s3Client = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY,
    secretAccessKey: env.S3_SECRET_KEY,
  },
  forcePathStyle: true,
});

const PRESIGN_EXPIRY_SECONDS = 15 * 60;

export async function createPresignedUpload(
  key: string,
  mimeType: string,
): Promise<{ uploadUrl: string; assetUrl: string }> {
  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: mimeType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: PRESIGN_EXPIRY_SECONDS });
  const assetUrl = `${env.S3_PUBLIC_URL}/${env.S3_BUCKET}/${key}`;

  return { uploadUrl, assetUrl };
}
