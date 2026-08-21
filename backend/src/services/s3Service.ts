import {
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";

import {
  getSignedUrl,
} from "@aws-sdk/s3-request-presigner";

const region =
  process.env.AWS_REGION;

const accessKeyId =
  process.env.AWS_ACCESS_KEY_ID;

const secretAccessKey =
  process.env.AWS_SECRET_ACCESS_KEY;

const bucketName =
  process.env.AWS_S3_BUCKET_NAME;

if (!region) {
  throw new Error(
    "AWS_REGION is not configured."
  );
}

if (!bucketName) {
  throw new Error(
    "AWS_S3_BUCKET_NAME is not configured."
  );
}

const s3Client =
  new S3Client({
    region,
    requestChecksumCalculation:
      "WHEN_REQUIRED",
    responseChecksumValidation:
      "WHEN_REQUIRED",
  });

export async function createUploadUrl(
  s3Key: string,
  contentType: string
) {
  const command =
    new PutObjectCommand({
      Bucket: bucketName,
      Key: s3Key,
      ContentType: contentType,
    });

  const uploadUrl =
    await getSignedUrl(
      s3Client,
      command,
      {
        expiresIn: 900,
      }
    );

  return uploadUrl;
}

export { s3Client, bucketName };