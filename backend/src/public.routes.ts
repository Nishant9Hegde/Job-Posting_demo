import { Router } from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from './config/env';
import { getPublicJob } from './modules/jobs/jobs.controller';
import { applyToJob } from './modules/applications/applications.controller';

// Ensure upload directory exists at startup
if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: env.uploadDir,
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    if (!allowed.includes(path.extname(file.originalname).toLowerCase())) {
      return cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
    cb(null, true);
  },
});

const router = Router();

// GET /api/public/jobs/:shareToken - view a job by its share link
router.get('/jobs/:shareToken', getPublicJob);

// POST /api/public/jobs/:shareToken/apply - submit a candidate application
router.post(
  '/jobs/:shareToken/apply',
  upload.single('cv'),
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone is required'),
    body('expectedCtc').optional().isNumeric().withMessage('Expected CTC must be a number'),
  ],
  applyToJob,
);

export default router;
