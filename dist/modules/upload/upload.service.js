"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadService = exports.UploadService = void 0;
/// <reference types="multer" />
const lib_storage_1 = require("@aws-sdk/lib-storage");
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_1 = __importDefault(require("../../config/s3"));
const env_1 = require("../../config/env");
class UploadService {
    async uploadLogo(file) {
        // Sanitize filename: remove special characters and spaces
        const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `logos/${Date.now()}-${sanitizedName}`;
        console.log(`[UploadService] Starting upload to S3: ${fileName}`);
        try {
            const upload = new lib_storage_1.Upload({
                client: s3_1.default,
                params: {
                    Bucket: env_1.env.awsBucketName,
                    Key: fileName,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                    // Removed ACL: 'public-read' because many modern buckets block ACLs.
                    // Public access should be managed via Bucket Policy.
                },
            });
            await upload.done();
            console.log(`[UploadService] Upload successful: ${fileName}`);
            // Construct the public URL
            const url = `https://${env_1.env.awsBucketName}.s3.${env_1.env.awsRegion}.amazonaws.com/${fileName}`;
            return url;
        }
        catch (error) {
            console.error(`[UploadService] S3 Upload Error:`, error);
            throw new Error(`Failed to upload to S3: ${error.message}`);
        }
    }
    async uploadImage(file, folder = 'images') {
        const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileName = `${folder}/${Date.now()}-${sanitizedName}`;
        try {
            const upload = new lib_storage_1.Upload({
                client: s3_1.default,
                params: {
                    Bucket: env_1.env.awsBucketName,
                    Key: fileName,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                },
            });
            await upload.done();
            return `https://${env_1.env.awsBucketName}.s3.${env_1.env.awsRegion}.amazonaws.com/${fileName}`;
        }
        catch (error) {
            console.error(`[UploadService] S3 Upload Error:`, error);
            throw new Error(`Failed to upload to S3: ${error.message}`);
        }
    }
    async deleteFile(url) {
        try {
            // Extract the key from the URL
            // URL format: https://bucket.s3.region.amazonaws.com/logos/filename
            const urlParts = url.split('.amazonaws.com/');
            if (urlParts.length < 2)
                return;
            const key = urlParts[1];
            console.log(`[UploadService] Deleting file from S3: ${key}`);
            await s3_1.default.send(new client_s3_1.DeleteObjectCommand({
                Bucket: env_1.env.awsBucketName,
                Key: key,
            }));
            console.log(`[UploadService] Deletion successful: ${key}`);
        }
        catch (error) {
            console.error(`[UploadService] S3 Delete Error:`, error);
        }
    }
}
exports.UploadService = UploadService;
exports.uploadService = new UploadService();
