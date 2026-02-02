import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  databaseUrl: process.env.DATABASE_URL || '',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwtSecret: process.env.JWT_SECRET || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'azure', // 'azure' or 'aws'
    azure: {
      accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME || '',
      accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY || '',
      containerName: process.env.AZURE_STORAGE_CONTAINER_NAME || 'images',
    },
    aws: {
      region: process.env.AWS_REGION || 'us-east-1',
      s3BucketName: process.env.S3_BUCKET_NAME || '',
    },
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.SMTP_FROM || 'Clueless Closet <noreply@clueless-closet.com>',
  },
};

// Export alias for compatibility
export const env = {
  NODE_ENV: config.nodeEnv,
  PORT: config.port,
  DATABASE_URL: config.databaseUrl,
  REDIS_URL: config.redisUrl,
  JWT_SECRET: config.jwtSecret,
  GEMINI_API_KEY: config.geminiApiKey,
  FRONTEND_URL: config.frontendUrl,
  STORAGE_PROVIDER: config.storage.provider,
  AZURE_STORAGE_ACCOUNT_NAME: config.storage.azure.accountName,
  AZURE_STORAGE_ACCOUNT_KEY: config.storage.azure.accountKey,
  AZURE_STORAGE_CONTAINER_NAME: config.storage.azure.containerName,
  AWS_REGION: config.storage.aws.region,
  S3_BUCKET_NAME: config.storage.aws.s3BucketName,
  SMTP_HOST: config.smtp.host,
  SMTP_PORT: config.smtp.port,
  SMTP_USER: config.smtp.user,
  SMTP_PASSWORD: config.smtp.password,
  SMTP_FROM: config.smtp.from,
};

// Validate required environment variables
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'GEMINI_API_KEY'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(`Missing required environment variables: ${missingVars.join(', ')}`);
  console.error('Please create a .env file based on .env.example');
  process.exit(1);
}
