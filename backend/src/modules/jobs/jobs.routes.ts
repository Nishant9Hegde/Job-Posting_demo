import { Router } from 'express';
import { body } from 'express-validator';
import { listJobs, getJob, createJob, updateJob, deleteJob } from './jobs.controller';
import applicationsRouter from '../applications/applications.routes';

const router = Router();

const createJobValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('offeredCtc').optional().isNumeric().withMessage('Offered CTC must be a number'),
];

const updateJobValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('skills').optional().isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('location').optional().trim().notEmpty().withMessage('Location cannot be empty'),
  body('offeredCtc').optional({ values: 'null' }).isNumeric().withMessage('Offered CTC must be a number'),
];

router.get('/', listJobs);
router.post('/', createJobValidation, createJob);
router.get('/:id', getJob);
router.put('/:id', updateJobValidation, updateJob);
router.delete('/:id', deleteJob);

// Nested: GET /api/jobs/:jobId/applications
router.use('/:jobId/applications', applicationsRouter);

export default router;
