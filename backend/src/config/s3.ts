/**
 * ProteinFirst India — AWS S3 Configuration (SDK v3)
 * For PDF report storage and pre-signed URL generation
 */

import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from './env';
import { logger } from '../utils/logger';

let s3Client: S3Client | null = null;

export function initializeS3(): S3Client | null {
  if (s3Client) return s3Client;

  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY || !env.AWS_S3_BUCKET) {
    logger.warn('⚠️  AWS S3 credentials not configured. PDF upload disabled.');
    return null;
  }

  try {
    s3Client = new S3Client({
      region: env.AWS_REGION,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      },
    });

    logger.info('✅ AWS S3 client initialized');
    return s3Client;
  } catch (error) {
    logger.error('❌ AWS S3 initialization failed:', error);
    return null;
  }
}

export async function uploadToS3(
  key: string,
  body: Buffer,
  contentType: string = 'application/pdf'
): Promise<string | null> {
  const client = initializeS3();
  if (!client || !env.AWS_S3_BUCKET) {
    logger.warn('S3 not configured. Skipping upload.');
    return null;
  }

  try {
    await client.send(new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }));

    // Generate pre-signed URL valid for 7 days
    const url = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
      }),
      { expiresIn: 7 * 24 * 60 * 60 }
    );

    logger.info(`📁 Uploaded to S3: ${key}`);
    return url;
  } catch (error) {
    logger.error('S3 upload error:', error);
    return null;
  }
}

export { s3Client };
