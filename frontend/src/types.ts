export interface Job {
  id: string;
  title: string;
  description: string;
  skills: string[];
  offeredCtc: number | null;
  location: string;
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus = 'pending' | 'shortlisted' | 'rejected';

export interface Application {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  cvPath: string;
  expectedCtc: number | null;
  status: ApplicationStatus;
  createdAt: string;
}
