import { AppDataSource } from '../../config/database';
import { sendApplicationStatusEmail } from '../../common/utils/email';
import { Application, ApplicationStatus } from './application.entity';
import { Job } from '../jobs/job.entity';

const appRepo = () => AppDataSource.getRepository(Application);
const jobRepo = () => AppDataSource.getRepository(Job);

const notifyCandidate = async (application: Application & { job?: Job }, status: ApplicationStatus): Promise<void> => {
  const jobTitle = application.job?.title;
  if (!jobTitle) {
    return;
  }

  try {
    await sendApplicationStatusEmail({
      to: application.email,
      candidateName: application.name,
      jobTitle,
      status,
    });
  } catch (error) {
    console.error(`Failed to send application email to ${application.email}:`, error);
  }
};

const getApplicationByJobForEmployer = (jobId: string, applicationId: string, employerId: string) =>
  appRepo()
    .createQueryBuilder('app')
    .innerJoinAndSelect('app.job', 'job')
    .where('app.id = :applicationId', { applicationId })
    .andWhere('app.jobId = :jobId', { jobId })
    .andWhere('job.employerId = :employerId', { employerId });

export const getApplicationsByJob = (jobId: string, employerId: string): Promise<Application[]> =>
  appRepo()
    .createQueryBuilder('app')
    .innerJoin('app.job', 'job')
    .where('app.jobId = :jobId', { jobId })
    .andWhere('job.employerId = :employerId', { employerId })
    .orderBy('app.createdAt', 'DESC')
    .getMany();

export const submitApplication = async (
  shareToken: string,
  data: { name: string; email: string; phone: string; cvPath?: string; expectedCtc?: number },
): Promise<Application> => {
  const job = await jobRepo().findOneBy({ shareToken });
  if (!job) throw new Error('Job not found');

  const application = appRepo().create({
    ...data,
    jobId: job.id,
    status: ApplicationStatus.Pending,
  });
  const savedApplication = await appRepo().save(application);

  await notifyCandidate({ ...savedApplication, job }, ApplicationStatus.Pending);

  return savedApplication;
};

export const getApplicationForEmployer = async (
  jobId: string,
  applicationId: string,
  employerId: string,
): Promise<Application | null> => getApplicationByJobForEmployer(jobId, applicationId, employerId).getOne();

export const updateApplicationStatus = async (
  jobId: string,
  applicationId: string,
  employerId: string,
  status: ApplicationStatus,
): Promise<Application | null> => {
  const application = await getApplicationByJobForEmployer(jobId, applicationId, employerId).getOne();

  if (!application) {
    return null;
  }

  const hasChanged = application.status !== status;
  application.status = status;

  const savedApplication = await appRepo().save(application);

  if (hasChanged) {
    await notifyCandidate(application, status);
  }

  return savedApplication;
};
