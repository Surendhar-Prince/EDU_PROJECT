import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const s3Client = new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "mock",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "mock",
    },
})

export async function getUploadUrl(key, contentType) {
    // Local development mock
    if (process.env.NODE_ENV === "development" && !process.env.AWS_S3_BUCKET) {
        return {
            uploadUrl: `/api/upload/local?key=${encodeURIComponent(key)}`,
            fileUrl: `/uploads/${key}`,
        }
    }

    const command = new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        ContentType: contentType,
    })

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })
    const fileUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`

    return { uploadUrl, fileUrl }
}
