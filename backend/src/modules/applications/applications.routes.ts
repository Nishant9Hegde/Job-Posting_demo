import { Router } from 'express';
import { body } from 'express-validator';
import { ApplicationStatus } from './application.entity';
import { getApplicationCv, listApplications, updateApplicationStatus } from './applications.controller';

// mergeParams lets us access :jobId from the parent jobs router
const router = Router({ mergeParams: true });

router.get('/', listApplications);
router.get('/:applicationId/cv', getApplicationCv);
router.put(
  '/:applicationId/status',
  [
    body('status')
      .isIn(Object.values(ApplicationStatus))
      .withMessage('Status must be pending, shortlisted, or rejected'),
  ],
  updateApplicationStatus,
);

export default router;
