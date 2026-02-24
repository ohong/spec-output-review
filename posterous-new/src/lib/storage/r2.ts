import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

function getS3Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export async function uploadToR2(
  buffer: Buffer,
  mimeType: string,
  userId: string,
  prefix: string = "uploads"
): Promise<{ r2Key: string; publicUrl: string }> {
  const ext = mimeType.split("/")[1] || "bin";
  const key = `${prefix}/${userId}/${randomUUID()}.${ext}`;
  const client = getS3Client();

  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );

  const publicUrl = `${process.env.R2_PUBLIC_URL}/${key}`;
  return { r2Key: key, publicUrl };
}

export async function deleteFromR2(r2Key: string): Promise<void> {
  const client = getS3Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: r2Key,
    })
  );
}
