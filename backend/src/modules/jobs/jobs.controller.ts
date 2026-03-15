import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as jobsService from './jobs.service';

export const listJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const jobs = await jobsService.getJobsByEmployer(req.user!.id);
    res.json(jobs);
  } catch (err) {
    next(err);
  }
};

export const getJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const job = await jobsService.getJobById(req.params.id, req.user!.id);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }
    res.json(job);
  } catch (err) {
    next(err);
  }
};

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { title, description, skills, offeredCtc, location } = req.body as {
      title: string;
      description: string;
      skills: string[];
      offeredCtc?: number;
      location: string;
    };
    const job = await jobsService.createJob(req.user!.id, {
      title,
      description,
      skills,
      offeredCtc: offeredCtc ?? null,
      location,
    });
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
};

export const updateJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const job = await jobsService.updateJob(req.params.id, req.user!.id, req.body as Partial<{
      title: string;
      description: string;
      skills: string[];
      offeredCtc: number | null;
      location: string;
    }>);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }
    res.json(job);
  } catch (err) {
    next(err);
  }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const deleted = await jobsService.deleteJob(req.params.id, req.user!.id);
    if (!deleted) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

export const getPublicJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const job = await jobsService.getJobByShareToken(req.params.shareToken);
    if (!job) {
      res.status(404).json({ message: 'Job not found' });
      return;
    }
    res.json(job);
  } catch (err) {
    next(err);
  }
};
