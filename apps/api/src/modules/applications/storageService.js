import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const RESUME_UPLOAD_DIR = path.resolve(__dirname, '../../../uploads/resumes');

// Ensure upload directory exists at startup
fs.mkdirSync(RESUME_UPLOAD_DIR, { recursive: true });

/**
 * Storage service abstraction for resume PDFs.
 * Currently backed by local disk (`/uploads/resumes`), structured so
 * `saveResume`, `getResumeStream`, and `deleteResume` can be swapped
 * cleanly to AWS S3 or Cloudinary without changing controllers.
 */
export const storageService = {
  /**
   * Persist an uploaded PDF buffer or file to storage and return metadata.
   * Validates PDF magic bytes (`%PDF-`) in addition to multer MIME checks.
   */
  async saveResume({ buffer, originalName }) {
    if (!buffer || buffer.length < 5 || buffer.subarray(0, 5).toString('utf8') !== '%PDF-') {
      const error = new Error('Invalid PDF file signature. Only authentic PDF files are allowed.');
      error.statusCode = 400;
      throw error;
    }

    const sanitizedOriginal = path
      .basename(originalName || 'resume.pdf')
      .replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueKey = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${sanitizedOriginal}`;
    const targetPath = path.join(RESUME_UPLOAD_DIR, uniqueKey);

    await fs.promises.writeFile(targetPath, buffer);

    return {
      fileName: originalName || 'resume.pdf',
      storageKey: uniqueKey,
      fileUrl: `/uploads/resumes/${uniqueKey}`,
      uploadedAt: new Date(),
    };
  },

  /**
   * Resolve a stored `/uploads/resumes/<key>` URL safely to a local file path.
   */
  resolveLocalPath(fileUrl) {
    if (!fileUrl) return null;
    const fileName = path.basename(fileUrl);
    const resolved = path.resolve(RESUME_UPLOAD_DIR, fileName);
    if (!resolved.startsWith(RESUME_UPLOAD_DIR + path.sep)) {
      return null;
    }
    return resolved;
  },

  /**
   * Remove a stored resume file if it exists. Ignores missing files gracefully.
   */
  async deleteResume(fileUrl) {
    const filePath = this.resolveLocalPath(fileUrl);
    if (!filePath) return;
    try {
      await fs.promises.unlink(filePath);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        throw err;
      }
    }
  },
};
