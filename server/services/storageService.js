import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '..', 'uploads');

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Saves an uploaded image buffer either to Cloudinary (when configured)
 * or to local structured storage under /uploads/<folder>.
 * @param {Express.Multer.File} file
 * @param {string} folder
 * @returns {Promise<{ url: string, provider: 'cloudinary' | 'local' }>}
 */
export async function uploadImageFile(file, folder = 'properties') {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `estatex/${folder}`,
      resource_type: 'image',
    });

    return {
      url: result.secure_url,
      provider: 'cloudinary',
    };
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const targetDir = path.join(UPLOADS_ROOT, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });

  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const fullPath = path.join(targetDir, filename);

  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    provider: 'local',
  };
}

export function getStorageProviderName() {
  return isCloudinaryConfigured() ? 'cloudinary' : 'local';
}
