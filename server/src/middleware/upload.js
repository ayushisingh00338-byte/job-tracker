import multer from 'multer';
import path from 'path';

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Multer memory storage allows strict MIME, extension, and PDF magic-byte
 * verification before delegating persistence to storageService (local or S3/Cloudinary).
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (file.mimetype !== 'application/pdf' || ext !== '.pdf') {
      const err = new Error('Only PDF files (application/pdf) are permitted.');
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  },
});

export const uploadResumeMiddleware = upload.single('resume');
