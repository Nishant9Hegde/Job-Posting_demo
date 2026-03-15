import type { Application, ApplicationStatus, Job } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type RequestOptions = {
  method?: HttpMethod;
  token?: string | null;
  body?: Record<string, unknown> | FormData;
};

type ApiErrorResponse = {
  message?: string;
  errors?: Array<{ msg?: string }>;
};

export type JobInput = {
  title: string;
  description: string;
  skills: string[];
  offeredCtc: number | null;
  location: string;
};

export type JobUpdateInput = Partial<JobInput>;

const resolveErrorMessage = (payload: ApiErrorResponse | null, fallback: string): string => {
  if (payload?.message) {
    return payload.message;
  }

  const firstValidationMessage = payload?.errors?.[0]?.msg;
  if (firstValidationMessage) {
    return firstValidationMessage;
  }

  return fallback;
};

const apiRequest = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers: HeadersInit = {};

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(options.body);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body,
  });

  if (response.status === 204) {
    return null as T;
  }

  const contentType = response.headers.get('content-type');
  const payload = contentType && contentType.includes('application/json') ? ((await response.json()) as unknown) : null;

  if (!response.ok) {
    throw new Error(
      resolveErrorMessage(payload as ApiErrorResponse | null, `Request failed with status ${response.status}`),
    );
  }

  return payload as T;
};

export const api = {
  register: (name: string, email: string, password: string): Promise<{ token: string }> =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    }),

  login: (email: string, password: string): Promise<{ token: string }> =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  listJobs: (token: string): Promise<Job[]> =>
    apiRequest('/jobs', {
      token,
    }),

  createJob: (token: string, data: JobInput): Promise<Job> =>
    apiRequest('/jobs', {
      method: 'POST',
      token,
      body: data,
    }),

  getJob: (token: string, id: string): Promise<Job> =>
    apiRequest(`/jobs/${id}`, {
      token,
    }),

  updateJob: (token: string, id: string, data: JobUpdateInput): Promise<Job> =>
    apiRequest(`/jobs/${id}`, {
      method: 'PUT',
      token,
      body: data,
    }),

  deleteJob: (token: string, id: string): Promise<null> =>
    apiRequest(`/jobs/${id}`, {
      method: 'DELETE',
      token,
    }),

  listApplications: (token: string, jobId: string): Promise<Application[]> =>
    apiRequest(`/jobs/${jobId}/applications`, {
      token,
    }),

  getApplicationCv: async (token: string, jobId: string, applicationId: string): Promise<Blob> => {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/applications/${applicationId}/cv`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const contentType = response.headers.get('content-type');
      const payload =
        contentType && contentType.includes('application/json')
          ? ((await response.json()) as ApiErrorResponse)
          : null;
      throw new Error(resolveErrorMessage(payload, `Request failed with status ${response.status}`));
    }

    return response.blob();
  },

  updateApplicationStatus: (
    token: string,
    jobId: string,
    applicationId: string,
    status: ApplicationStatus,
  ): Promise<Application> =>
    apiRequest(`/jobs/${jobId}/applications/${applicationId}/status`, {
      method: 'PUT',
      token,
      body: { status },
    }),

  getPublicJob: (shareToken: string): Promise<Job> =>
    apiRequest(`/public/jobs/${shareToken}`),

  submitApplication: (shareToken: string, formData: FormData): Promise<Application> =>
    apiRequest(`/public/jobs/${shareToken}/apply`, {
      method: 'POST',
      body: formData,
    }),
};
