import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import sharp from 'sharp';

@Injectable()
export class StorageService {
    private readonly s3Client: S3Client;
    private readonly bucketName: string;
    private readonly logger = new Logger(StorageService.name);
    private readonly basePath = 'aexonyte/salon/';

    constructor(private configService: ConfigService) {
        const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY_ID') as string;
        const secretAccessKey = this.configService.get<string>('R2_SECRET_ACCESS_KEY') as string;
        const accountId = this.configService.get<string>('R2_ACCOUNT_ID') as string;
        this.bucketName = this.configService.get<string>('R2_BUCKET_NAME') as string;

        this.s3Client = new S3Client({
            region: 'auto',
            endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        });
    }

    async uploadFile(
        file: Express.Multer.File,
        fileName?: string,
        subPath?: string,
        compress: boolean = false
    ): Promise<string> {
        // Ensure subPath doesn't start or end with / for consistent joining
        const cleanSubPath = (subPath || '').replace(/^\/+|\/+$/g, '');

        let buffer = file.buffer;
        let contentType = file.mimetype;
        let finalFileName = fileName || `${Date.now()}-${file.originalname}`;

        if (compress) {
            try {
                buffer = await sharp(file.buffer)
                    .resize(800, 800, { fit: 'cover', withoutEnlargement: true })
                    .webp({ quality: 80 })
                    .toBuffer();
                contentType = 'image/webp';

                // If using custom filename, ensure it has .webp extension
                if (fileName) {
                    finalFileName = fileName.endsWith('.webp') ? fileName : `${fileName}.webp`;
                } else {
                    finalFileName = `${Date.now()}-${file.originalname.split('.')[0]}.webp`;
                }
            } catch (error) {
                this.logger.warn(`Compression failed, falling back to original file: ${error.message}`);
            }
        }

        const key = `${this.basePath}${cleanSubPath}/${finalFileName}`;

        try {
            await this.s3Client.send(
                new PutObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                    Body: buffer,
                    ContentType: contentType,
                }),
            );
            return { key, url: this.getPublicUrl(key) } as any;
        } catch (error) {
            this.logger.error(`Error uploading to R2: ${error.message}`);
            throw error;
        }
    }

    async deleteFile(key: string): Promise<void> {
        try {
            await this.s3Client.send(
                new DeleteObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            );
        } catch (error) {
            this.logger.error(`Error deleting from R2: ${error.message}`);
            throw error;
        }
    }

    getPublicUrl(key: string): string {
        const accountId = this.configService.get<string>('R2_ACCOUNT_ID') as string;
        // Constructing R2.dev URL or similar.
        // Assuming public access or standard R2 URL structure
        // If private, this URL might not work without signing.
        // But user asked to save full path.
        // Let's use the endpoint format: https://{accountId}.r2.cloudflarestorage.com/{bucketName}/{key}
        // OR better: https://{public_domain}/{key} if configured.
        // Since I don't have public domain, I'll return the full internal R2 URL which effectively represents the "Full Path".
        return `https://${accountId}.r2.cloudflarestorage.com/${this.bucketName}/${key}`;
    }

    async generateSignedUrl(key: string): Promise<string> {
        try {
            const command = new GetObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            });
            // Expires in 15 minutes (900 seconds)
            return await getSignedUrl(this.s3Client, command, { expiresIn: 900 });
        } catch (error) {
            this.logger.error(`Error generating signed URL: ${error.message}`);
            throw error;
        }
    }
}
