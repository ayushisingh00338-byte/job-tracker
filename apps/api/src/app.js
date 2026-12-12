import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';

import authRoutes from './modules/auth/authRoutes.js';
import applicationRoutes from './modules/applications/applicationRoutes.js';
import Application from './modules/applications/Application.js';
import { requireAuth } from './modules/auth/auth.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';
import { storageService } from './modules/applications/storageService.js';

export function createApp() {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'job-tracker-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/applications', applicationRoutes);

  // Protected static serving for uploaded PDF resumes with strict per-user isolation
  app.get('/uploads/resumes/:filename', requireAuth, async (req, res, next) => {
    try {
      const safeFileName = path.basename(req.params.filename);
      const expectedUrl = `/uploads/resumes/${safeFileName}`;

      const ownedApp = await Application.findOne({
        userId: req.user._id,
        'resume.fileUrl': expectedUrl,
      }).select('_id resume');

      if (!ownedApp) {
        return res.status(404).json({ message: 'Resume not found or access denied.' });
      }

      const filePath = storageService.resolveLocalPath(expectedUrl);
      if (!filePath || !fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'Stored resume file not found.' });
      }

      const disposition = req.query.download === 'true' ? 'attachment' : 'inline';
      const originalName = (ownedApp.resume?.fileName || safeFileName).replace(/["\r\n]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disposition}; filename="${originalName}"`);
      return res.sendFile(filePath);
    } catch (err) {
      return next(err);
    }
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
