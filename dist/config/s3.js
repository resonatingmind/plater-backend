"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_s3_1 = require("@aws-sdk/client-s3");
const env_1 = require("./env");
// Configure and initialize AWS S3 Client (v3)
const s3 = new client_s3_1.S3Client({
    region: env_1.env.awsRegion,
    credentials: {
        accessKeyId: env_1.env.awsAccessKey,
        secretAccessKey: env_1.env.awsSecretKey,
    },
});
exports.default = s3;
