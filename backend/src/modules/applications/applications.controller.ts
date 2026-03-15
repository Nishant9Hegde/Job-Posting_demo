import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import fs from 'fs';
import path from 'path';
import * as appsService from './applications.service';
import { ApplicationStatus } from './application.entity';
import { env } from '../../config/env';

export const applyToJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  if (!req.file) {
    res.status(400).json({ message: 'CV file is required' });
    return;
  }

  try {
    const { name, email, phone, expectedCtc } = req.body as {
      name: string;
      email: string;
      phone: string;
      expectedCtc?: string;
    };
    const cvPath = req.file.path;
    const application = await appsService.submitApplication(req.params.shareToken, {
      name,
      email,
      phone,
      cvPath,
      expectedCtc: expectedCtc !== undefined ? parseFloat(expectedCtc) : undefined,
    });
    res.status(201).json(application);
  } catch (err) {
    if (err instanceof Error && err.message === 'Job not found') {
      res.status(404).json({ message: err.message });
      return;
    }
    next(err);
  }
};

export const listApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const applications = await appsService.getApplicationsByJob(req.params.jobId, req.user!.id);
    res.json(applications);
  } catch (err) {
    next(err);
  }
};

export const getApplicationCv = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const application = await appsService.getApplicationForEmployer(
      req.params.jobId,
      req.params.applicationId,
      req.user!.id,
    );

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    if (!application.cvPath) {
      res.status(404).json({ message: 'CV not found' });
      return;
    }

    const cvFileName = path.basename(application.cvPath);
    const cvAbsolutePath = path.resolve(env.uploadDir, cvFileName);

    if (!fs.existsSync(cvAbsolutePath)) {
      res.status(404).json({ message: 'CV file is missing on server' });
      return;
    }

    res.sendFile(cvAbsolutePath);
  } catch (err) {
    next(err);
  }
};

export const updateApplicationStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { status } = req.body as { status: ApplicationStatus };
    const application = await appsService.updateApplicationStatus(
      req.params.jobId,
      req.params.applicationId,
      req.user!.id,
      status,
    );

    if (!application) {
      res.status(404).json({ message: 'Application not found' });
      return;
    }

    res.json(application);
  } catch (err) {
    next(err);
  }
};
