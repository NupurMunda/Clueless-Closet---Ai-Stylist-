import { BlobServiceClient, StorageSharedKeyCredential, ContainerClient } from '@azure/storage-blob';
import { env } from '../config/env.js';
import crypto from 'crypto';

/**
 * Storage Service - Supports both Azure Blob Storage and AWS S3
 *
 * Environment Variables:
 * - STORAGE_PROVIDER: 'azure' or 'aws' (defaults to 'azure')
 * - AZURE_STORAGE_ACCOUNT_NAME: Azure storage account name
 * - AZURE_STORAGE_ACCOUNT_KEY: Azure storage account key
 * - AZURE_STORAGE_CONTAINER_NAME: Container name for blob storage
 * - AWS_REGION: AWS region (if using S3)
 * - S3_BUCKET_NAME: S3 bucket name (if using S3)
 */

class StorageService {
  private provider: 'azure' | 'aws';
  private blobServiceClient?: BlobServiceClient;
  private containerClient?: ContainerClient;
  private containerName: string;

  constructor() {
    this.provider = (env.STORAGE_PROVIDER as 'azure' | 'aws') || 'azure';
    this.containerName = env.AZURE_STORAGE_CONTAINER_NAME || 'images';

    if (this.provider === 'azure') {
      this.initializeAzureBlobStorage();
    } else {
      // AWS S3 initialization would go here if needed
      console.log('AWS S3 storage not yet implemented');
    }
  }

  private initializeAzureBlobStorage(): void {
    const accountName = env.AZURE_STORAGE_ACCOUNT_NAME;
    const accountKey = env.AZURE_STORAGE_ACCOUNT_KEY;

    if (!accountName) {
      console.warn('⚠ Azure Storage not configured - file uploads will not work');
      console.warn('  Set AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY environment variables');
      return;
    }

    if (!accountKey) {
      console.warn('⚠ Azure Storage account key not set - file uploads will not work');
      return;
    }

    try {
      const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);

      this.blobServiceClient = new BlobServiceClient(
        `https://${accountName}.blob.core.windows.net`,
        sharedKeyCredential
      );

      this.containerClient = this.blobServiceClient.getContainerClient(this.containerName);

      console.log(`✓ Azure Blob Storage initialized (account: ${accountName}, container: ${this.containerName})`);
    } catch (error) {
      console.error('Failed to initialize Azure Blob Storage:', error);
    }
  }

  /**
   * Ensure the storage container exists
   */
  async ensureContainer(): Promise<void> {
    if (!this.containerClient) {
      throw new Error('Storage service not initialized');
    }

    try {
      const exists = await this.containerClient.exists();
      if (!exists) {
        await this.containerClient.create({
          access: 'blob', // Public read access for images
        });
        console.log(`✓ Created container: ${this.containerName}`);
      }
    } catch (error) {
      console.error('Failed to ensure container exists:', error);
      throw error;
    }
  }

  /**
   * Upload a file to blob storage
   * @param base64Data - Base64 encoded file data (with or without data URI prefix)
   * @param folder - Optional folder path within container
   * @returns Public URL of the uploaded file
   */
  async uploadFile(base64Data: string, folder: string = ''): Promise<string> {
    if (!this.containerClient) {
      throw new Error('Storage service not initialized - check environment variables');
    }

    try {
      // Remove data URI prefix if present (e.g., "data:image/png;base64,")
      const base64Content = base64Data.includes('base64,')
        ? base64Data.split('base64,')[1]
        : base64Data;

      // Convert base64 to buffer
      const buffer = Buffer.from(base64Content, 'base64');

      // Detect content type from data URI or default to image/jpeg
      let contentType = 'image/jpeg';
      if (base64Data.includes('data:')) {
        const match = base64Data.match(/data:([^;]+);/);
        if (match) {
          contentType = match[1];
        }
      }

      // Generate unique filename
      const extension = contentType.split('/')[1] || 'jpg';
      const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${extension}`;
      const blobName = folder ? `${folder}/${filename}` : filename;

      // Get blob client
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

      // Upload with proper content type
      await blockBlobClient.uploadData(buffer, {
        blobHTTPHeaders: {
          blobContentType: contentType,
        },
      });

      // Return public URL
      return blockBlobClient.url;
    } catch (error) {
      console.error('Failed to upload file to Azure Blob Storage:', error);
      throw new Error('File upload failed');
    }
  }

  /**
   * Delete a file from blob storage
   * @param url - Public URL of the file to delete
   */
  async deleteFile(url: string): Promise<void> {
    if (!this.containerClient) {
      throw new Error('Storage service not initialized');
    }

    try {
      // Extract blob name from URL
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      const blobName = pathParts.slice(2).join('/'); // Skip first two parts (empty and container name)

      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.deleteIfExists();

      console.log(`✓ Deleted blob: ${blobName}`);
    } catch (error) {
      console.error('Failed to delete file from Azure Blob Storage:', error);
      // Don't throw - deletion failures shouldn't block the request
    }
  }

  /**
   * Check if storage is properly configured
   */
  isConfigured(): boolean {
    return !!this.containerClient;
  }

  /**
   * Get storage provider name
   */
  getProvider(): string {
    return this.provider;
  }
}

// Export singleton instance
export const storageService = new StorageService();

// Initialize container on startup (don't await to avoid blocking)
if (storageService.isConfigured()) {
  storageService.ensureContainer().catch(err => {
    console.error('Failed to initialize storage container:', err);
  });
}
