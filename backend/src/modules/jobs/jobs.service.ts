import { AppDataSource } from '../../config/database';
import { Job } from './job.entity';

const jobRepo = () => AppDataSource.getRepository(Job);

export const getJobsByEmployer = (employerId: string): Promise<Job[]> =>
  jobRepo().find({ where: { employerId }, order: { createdAt: 'DESC' } });

export const getJobById = (id: string, employerId: string): Promise<Job | null> =>
  jobRepo().findOne({ where: { id, employerId } });

export const getJobByShareToken = (shareToken: string): Promise<Job | null> =>
  jobRepo().findOne({ where: { shareToken } });

export const createJob = async (
  employerId: string,
  data: Pick<Job, 'title' | 'description' | 'skills' | 'offeredCtc' | 'location'>,
): Promise<Job> => {
  const job = jobRepo().create({ ...data, employerId });
  return jobRepo().save(job);
};

export const updateJob = async (
  id: string,
  employerId: string,
  data: Partial<Pick<Job, 'title' | 'description' | 'skills' | 'offeredCtc' | 'location'>>,
): Promise<Job | null> => {
  const job = await getJobById(id, employerId);
  if (!job) return null;
  Object.assign(job, data);
  return jobRepo().save(job);
};

export const deleteJob = async (id: string, employerId: string): Promise<boolean> => {
  const job = await getJobById(id, employerId);
  if (!job) return false;
  await jobRepo().remove(job);
  return true;
};
